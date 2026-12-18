import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { join } from 'path';
import { rm } from 'fs/promises';
import { DatabaseService } from '../database/database.service';
import { pastaNotasFiscais } from '../social/uploads';
import { ListarLancamentosDto, SalvarLancamentoManualDto } from './financeiro.dto';
import { lerOfx, type ExtratoOfx, type LancamentoOfx } from './ofx';

export const MAX_NOTAS_POR_LANCAMENTO = 20;

// Precisa de "FROM fin_lancamentos l LEFT JOIN fin_contas c ON c.id = l.conta_id".
const CAMPOS_LANCAMENTO = `l.id, l.origem, to_char(l.data, 'YYYY-MM-DD') AS data, l.valor::float AS valor,
  l.historico, l.descricao, l.documento, l.conta_id, c.agencia AS conta_agencia, c.conta AS conta_numero,
  (SELECT COUNT(*)::int FROM fin_lancamentos_notas n WHERE n.lancamento_id = l.id) AS qtd_notas`;

type Analise = {
  extrato: ExtratoOfx;
  novos: LancamentoOfx[];
  repetidos: number;
  ignoradosHoje: number;
};

// Lê um valor digitado na busca em formato brasileiro: "30", "30,5", "1.059,00", "R$ 852,52", "-30".
function valorDaBusca(termo: string): { numero: string; centavos: boolean } | null {
  const t = termo.replace(/r\$/i, '').replace(/\s/g, '').replace(/^[-+]/, '');
  let numero: string;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) numero = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d+(,\d{1,2})?$/.test(t)) numero = t.replace(',', '.');
  else if (/^\d+\.\d{1,2}$/.test(t)) numero = t;
  else return null;
  return { numero, centavos: numero.includes('.') };
}

const chave = (l: { fitid: string; valor: number | string }) =>
  `${l.fitid}|${Number(l.valor).toFixed(2)}`;

@Injectable()
export class FinanceiroService {
  constructor(private readonly db: DatabaseService) {}

  // ---------- importação ----------

  // O FITID da Sicoob é data + valor + sequência do dia: um extrato baixado no meio do dia pode
  // renumerar os movimentos daquele dia, então os de hoje ficam para a próxima importação.
  private async analisar(arquivo: Buffer): Promise<Analise> {
    const extrato = lerOfx(arquivo);
    const { hoje } = (await this.db.queryOne<{ hoje: string }>(
      `SELECT to_char(CURRENT_DATE, 'YYYY-MM-DD') AS hoje`,
    ))!;
    const validos = extrato.lancamentos.filter((l) => l.data < hoje);

    const conta = await this.db.queryOne<{ id: string }>(
      `SELECT id FROM fin_contas WHERE banco = $1 AND agencia = $2 AND conta = $3`,
      [extrato.banco, extrato.agencia, extrato.conta],
    );

    let existentes = new Set<string>();
    if (conta && validos.length) {
      const rows = await this.db.query<{ fitid: string; valor: string }>(
        `SELECT fitid, valor FROM fin_lancamentos WHERE conta_id = $1 AND fitid = ANY($2::text[])`,
        [conta.id, validos.map((l) => l.fitid)],
      );
      existentes = new Set(rows.map(chave));
    }

    const novos = validos.filter((l) => !existentes.has(chave(l)));
    return {
      extrato,
      novos,
      repetidos: validos.length - novos.length,
      ignoradosHoje: extrato.lancamentos.length - validos.length,
    };
  }

  private resumoAnalise({ extrato, novos, repetidos, ignoradosHoje }: Analise) {
    const datas = novos.map((l) => l.data).sort();
    const soma = (f: (v: number) => boolean) =>
      novos.filter((l) => f(l.valor)).reduce((s, l) => s + l.valor, 0);
    return {
      banco: extrato.banco,
      agencia: extrato.agencia,
      conta: extrato.conta,
      total_arquivo: extrato.lancamentos.length,
      novos: novos.length,
      repetidos,
      ignorados_hoje: ignoradosHoje,
      data_inicio: datas[0] ?? null,
      data_fim: datas.at(-1) ?? null,
      entradas: Number(soma((v) => v > 0).toFixed(2)),
      saidas: Number(soma((v) => v < 0).toFixed(2)),
      saldo: extrato.saldo,
      saldo_data: extrato.saldoData,
    };
  }

  async previa(arquivo: Buffer) {
    return this.resumoAnalise(await this.analisar(arquivo));
  }

  async importar(arquivo: Buffer, nomeArquivo: string, usuarioId: string) {
    const analise = await this.analisar(arquivo);
    const { extrato, novos } = analise;
    if (!novos.length)
      throw new BadRequestException('Nenhum lançamento novo neste arquivo');
    const resumo = this.resumoAnalise(analise);

    return this.db.withTransaction(async (client) => {
      const conta = await client.query<{ id: string }>(
        `INSERT INTO fin_contas (banco, agencia, conta) VALUES ($1, $2, $3)
         ON CONFLICT (banco, agencia, conta) DO UPDATE SET banco = EXCLUDED.banco
         RETURNING id`,
        [extrato.banco, extrato.agencia, extrato.conta],
      );
      const contaId = conta.rows[0].id;

      const importacao = await client.query<{ id: string }>(
        `INSERT INTO fin_importacoes
           (conta_id, arquivo_nome, data_inicio, data_fim, qtd_novos, qtd_repetidos, saldo, saldo_data, usuario_id)
         VALUES ($1, $2, $3, $4, 0, 0, $5, $6, $7) RETURNING id`,
        [
          contaId,
          nomeArquivo,
          resumo.data_inicio,
          resumo.data_fim,
          extrato.saldo,
          extrato.saldoData,
          usuarioId,
        ],
      );
      const importacaoId = importacao.rows[0].id;

      // ON CONFLICT cobre uma importação simultânea do mesmo arquivo: a contagem final vem do rowCount.
      const inseridos = await client.query(
        `INSERT INTO fin_lancamentos (conta_id, importacao_id, fitid, data, valor, historico, descricao, documento)
         SELECT $1, $2, t.fitid, t.data, t.valor, t.historico, t.descricao, t.documento
         FROM unnest($3::text[], $4::date[], $5::numeric[], $6::text[], $7::text[], $8::text[])
           AS t(fitid, data, valor, historico, descricao, documento)
         ON CONFLICT (conta_id, fitid, valor) DO NOTHING`,
        [
          contaId,
          importacaoId,
          novos.map((l) => l.fitid),
          novos.map((l) => l.data),
          novos.map((l) => l.valor),
          novos.map((l) => l.historico),
          novos.map((l) => l.descricao),
          novos.map((l) => l.documento),
        ],
      );
      const qtdNovos = inseridos.rowCount ?? 0;
      if (!qtdNovos)
        throw new BadRequestException('Nenhum lançamento novo neste arquivo');
      const qtdRepetidos = analise.repetidos + (novos.length - qtdNovos);

      await client.query(
        `UPDATE fin_importacoes SET qtd_novos = $2, qtd_repetidos = $3 WHERE id = $1`,
        [importacaoId, qtdNovos, qtdRepetidos],
      );

      return {
        ...resumo,
        id: importacaoId,
        novos: qtdNovos,
        repetidos: qtdRepetidos,
      };
    });
  }

  listImportacoes() {
    return this.db.query(
      `SELECT i.id, i.arquivo_nome, to_char(i.data_inicio, 'YYYY-MM-DD') AS data_inicio,
              to_char(i.data_fim, 'YYYY-MM-DD') AS data_fim, i.qtd_novos, i.qtd_repetidos,
              i.saldo::float AS saldo, to_char(i.saldo_data, 'YYYY-MM-DD') AS saldo_data, i.created_at,
              c.agencia, c.conta, u.nome AS usuario_nome
       FROM fin_importacoes i
       JOIN fin_contas c ON c.id = i.conta_id
       LEFT JOIN sis_usuarios u ON u.id = i.usuario_id
       ORDER BY i.created_at DESC`,
    );
  }

  async removeImportacao(id: string) {
    const notas = await this.db.query<{ arquivo: string }>(
      `SELECT n.arquivo FROM fin_lancamentos_notas n
       JOIN fin_lancamentos l ON l.id = n.lancamento_id
       WHERE l.importacao_id = $1`,
      [id],
    );
    const apagada = await this.db.queryOne<{ id: string }>(
      `DELETE FROM fin_importacoes WHERE id = $1 RETURNING id`,
      [id],
    );
    if (!apagada) throw new NotFoundException('Importação não encontrada');
    await Promise.all(notas.map((n) => this.apagarArquivoNota(n.arquivo)));
  }

  // ---------- nota fiscal das saídas (uma ou mais folhas) ----------

  private apagarArquivoNota(arquivo: string) {
    return rm(join(pastaNotasFiscais(), arquivo), { force: true });
  }

  listNotas(lancamentoId: string) {
    return this.db.query(
      `SELECT id, nome, mime_type, created_at FROM fin_lancamentos_notas
       WHERE lancamento_id = $1 ORDER BY created_at, id`,
      [lancamentoId],
    );
  }

  async anexarNota(lancamentoId: string, file: Express.Multer.File) {
    const lancamento = await this.db.queryOne<{ valor: number; qtd: number }>(
      `SELECT l.valor::float AS valor,
              (SELECT COUNT(*)::int FROM fin_lancamentos_notas n WHERE n.lancamento_id = l.id) AS qtd
       FROM fin_lancamentos l WHERE l.id = $1`,
      [lancamentoId],
    );
    const recusar = async (erro: Error) => {
      await rm(file.path, { force: true });
      throw erro;
    };
    if (!lancamento) return recusar(new NotFoundException('Lançamento não encontrado'));
    if (lancamento.valor >= 0)
      return recusar(new BadRequestException('Nota fiscal só pode ser anexada a saídas'));
    if (lancamento.qtd >= MAX_NOTAS_POR_LANCAMENTO)
      return recusar(
        new BadRequestException(`No máximo ${MAX_NOTAS_POR_LANCAMENTO} arquivos por lançamento`),
      );
    // multer entrega o nome em latin1; converte para não corromper acentos.
    const nome = Buffer.from(file.originalname, 'latin1').toString('utf8');
    return this.db.queryOne(
      `INSERT INTO fin_lancamentos_notas (lancamento_id, arquivo, nome, mime_type)
       VALUES ($1, $2, $3, $4) RETURNING id, nome, mime_type, created_at`,
      [lancamentoId, file.filename, nome, file.mimetype],
    );
  }

  async arquivoNota(id: string) {
    const nota = await this.db.queryOne<{ arquivo: string; nome: string; mime_type: string }>(
      `SELECT arquivo, nome, mime_type FROM fin_lancamentos_notas WHERE id = $1`,
      [id],
    );
    if (!nota) throw new NotFoundException('Arquivo da nota fiscal não encontrado');
    return {
      caminho: join(pastaNotasFiscais(), nota.arquivo),
      nome: nota.nome,
      mime_type: nota.mime_type,
    };
  }

  async removerNota(id: string) {
    const nota = await this.db.queryOne<{ arquivo: string }>(
      `DELETE FROM fin_lancamentos_notas WHERE id = $1 RETURNING arquivo`,
      [id],
    );
    if (!nota) throw new NotFoundException('Arquivo da nota fiscal não encontrado');
    await this.apagarArquivoNota(nota.arquivo);
  }

  // ---------- lançamentos manuais (ex.: pagos em dinheiro) ----------

  listManuais() {
    return this.db.query(
      `SELECT ${CAMPOS_LANCAMENTO}, u.nome AS usuario_nome, l.created_at
       FROM fin_lancamentos l
       LEFT JOIN fin_contas c ON c.id = l.conta_id
       LEFT JOIN sis_usuarios u ON u.id = l.usuario_id
       WHERE l.origem = 'manual'
       ORDER BY l.data DESC, l.created_at DESC`,
    );
  }

  private async validarManual(dto: SalvarLancamentoManualDto) {
    const { hoje } = (await this.db.queryOne<{ hoje: string }>(
      `SELECT to_char(CURRENT_DATE, 'YYYY-MM-DD') AS hoje`,
    ))!;
    if (dto.data.slice(0, 10) > hoje) throw new BadRequestException('A data não pode ser futura');
    if (dto.conta_id) {
      const conta = await this.db.queryOne(`SELECT id FROM fin_contas WHERE id = $1`, [dto.conta_id]);
      if (!conta) throw new BadRequestException('Conta não encontrada');
    }
    const texto = (v?: string | null) => v?.trim() || null;
    return [
      dto.data.slice(0, 10),
      dto.valor,
      dto.descricao.trim(),
      texto(dto.historico),
      texto(dto.documento),
      dto.conta_id || null,
    ];
  }

  private async buscarManual(id: string) {
    const lancamento = await this.db.queryOne(
      `SELECT ${CAMPOS_LANCAMENTO}
       FROM fin_lancamentos l LEFT JOIN fin_contas c ON c.id = l.conta_id
       WHERE l.id = $1`,
      [id],
    );
    if (!lancamento) throw new NotFoundException('Lançamento não encontrado');
    return lancamento as { origem: string; valor: number; qtd_notas: number };
  }

  async criarManual(dto: SalvarLancamentoManualDto, usuarioId: string) {
    const valores = await this.validarManual(dto);
    const { id } = (await this.db.queryOne<{ id: string }>(
      `INSERT INTO fin_lancamentos (origem, data, valor, descricao, historico, documento, conta_id, usuario_id)
       VALUES ('manual', $1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [...valores, usuarioId],
    ))!;
    return this.buscarManual(id);
  }

  async atualizarManual(id: string, dto: SalvarLancamentoManualDto) {
    const atual = await this.buscarManual(id);
    if (atual.origem !== 'manual')
      throw new BadRequestException('Só lançamentos manuais podem ser alterados');
    if (dto.valor > 0 && atual.qtd_notas)
      throw new BadRequestException(
        'Este lançamento tem nota fiscal anexada: exclua os arquivos da nota antes de mudar para entrada',
      );
    const valores = await this.validarManual(dto);
    await this.db.query(
      `UPDATE fin_lancamentos
       SET data = $2, valor = $3, descricao = $4, historico = $5, documento = $6, conta_id = $7
       WHERE id = $1`,
      [id, ...valores],
    );
    return this.buscarManual(id);
  }

  async removerManual(id: string) {
    const atual = await this.buscarManual(id);
    if (atual.origem !== 'manual')
      throw new BadRequestException('Só lançamentos manuais podem ser excluídos');
    const notas = await this.db.query<{ arquivo: string }>(
      `SELECT arquivo FROM fin_lancamentos_notas WHERE lancamento_id = $1`,
      [id],
    );
    await this.db.query(`DELETE FROM fin_lancamentos WHERE id = $1`, [id]);
    await Promise.all(notas.map((n) => this.apagarArquivoNota(n.arquivo)));
  }

  // ---------- consulta ----------

  listContas() {
    return this.db.query(
      `SELECT id, banco, agencia, conta FROM fin_contas ORDER BY agencia, conta`,
    );
  }

  private filtro(dto: ListarLancamentosDto) {
    const where = ['TRUE'];
    const params: unknown[] = [];
    const param = (valor: unknown) => {
      params.push(valor);
      return `$${params.length}`;
    };
    if (dto.inicio) where.push(`l.data >= ${param(dto.inicio)}`);
    if (dto.fim) where.push(`l.data <= ${param(dto.fim)}`);
    if (dto.tipo === 'entrada') where.push('l.valor > 0');
    if (dto.tipo === 'saida') where.push('l.valor < 0');
    if (dto.conta_id === 'dinheiro') where.push('l.conta_id IS NULL');
    else if (dto.conta_id) where.push(`l.conta_id = ${param(dto.conta_id)}`);
    const temNota = 'EXISTS (SELECT 1 FROM fin_lancamentos_notas n WHERE n.lancamento_id = l.id)';
    if (dto.nota === 'com') where.push(temNota);
    if (dto.nota === 'sem') where.push(`l.valor < 0 AND NOT ${temNota}`);
    if (dto.valor_min) where.push(`ABS(l.valor) >= ${param(dto.valor_min)}`);
    if (dto.valor_max) where.push(`ABS(l.valor) <= ${param(dto.valor_max)}`);
    if (dto.excluir_valores) {
      where.push(`l.valor <> ALL(${param(dto.excluir_valores.split(','))}::numeric[])`);
    }
    const textos = (dto.excluir_textos ?? '')
      .split('|')
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => `%${t}%`);
    if (textos.length) {
      const p = param(textos);
      where.push(
        `NOT (COALESCE(l.descricao, '') ILIKE ANY(${p}::text[]) OR COALESCE(l.historico, '') ILIKE ANY(${p}::text[]))`,
      );
    }
    const documento = dto.documento?.trim();
    if (documento) where.push(`l.documento ILIKE ${param(`%${documento}%`)}`);
    const termo = dto.search?.trim();
    if (termo) {
      const p = param(`%${termo}%`);
      const condicoes = [`l.descricao ILIKE ${p}`, `l.historico ILIKE ${p}`, `l.documento ILIKE ${p}`];
      const valor = valorDaBusca(termo);
      if (valor) {
        // "852,52" acha esse valor exato; "852" acha de 852,00 a 852,99. Sem olhar o sinal.
        const v = param(valor.numero);
        condicoes.push(
          valor.centavos ? `ABS(l.valor) = ${v}` : `(ABS(l.valor) >= ${v} AND ABS(l.valor) < ${v} + 1)`,
        );
      }
      where.push(`(${condicoes.join(' OR ')})`);
    }
    return { where: where.join(' AND '), params };
  }

  listLancamentos(dto: ListarLancamentosDto) {
    const { where, params } = this.filtro(dto);
    return this.db.query(
      `SELECT ${CAMPOS_LANCAMENTO}
       FROM fin_lancamentos l
       LEFT JOIN fin_contas c ON c.id = l.conta_id
       WHERE ${where}
       ORDER BY l.data DESC, l.fitid DESC NULLS FIRST, l.created_at DESC`,
      params,
    );
  }

  resumo(dto: ListarLancamentosDto) {
    const { where, params } = this.filtro(dto);
    return this.db.queryOne(
      `SELECT COALESCE(SUM(l.valor) FILTER (WHERE l.valor > 0), 0)::float AS entradas,
              COALESCE(SUM(l.valor) FILTER (WHERE l.valor < 0), 0)::float AS saidas,
              COALESCE(SUM(l.valor), 0)::float AS saldo,
              COUNT(*)::int AS quantidade
       FROM fin_lancamentos l
       WHERE ${where}`,
      params,
    );
  }
}
