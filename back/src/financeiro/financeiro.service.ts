import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { join } from 'path';
import { rm } from 'fs/promises';
import { DatabaseService } from '../database/database.service';
import { pastaNotasFiscais } from '../social/uploads';
import { ListarLancamentosDto } from './financeiro.dto';
import { lerOfx, type ExtratoOfx, type LancamentoOfx } from './ofx';

type Analise = {
  extrato: ExtratoOfx;
  novos: LancamentoOfx[];
  repetidos: number;
  ignoradosHoje: number;
};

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
    const notas = await this.db.query<{ nf_arquivo: string }>(
      `SELECT nf_arquivo FROM fin_lancamentos WHERE importacao_id = $1 AND nf_arquivo IS NOT NULL`,
      [id],
    );
    const apagada = await this.db.queryOne<{ id: string }>(
      `DELETE FROM fin_importacoes WHERE id = $1 RETURNING id`,
      [id],
    );
    if (!apagada) throw new NotFoundException('Importação não encontrada');
    await Promise.all(notas.map((n) => this.apagarArquivoNota(n.nf_arquivo)));
  }

  // ---------- nota fiscal das saídas ----------

  private apagarArquivoNota(arquivo: string | null) {
    if (!arquivo) return Promise.resolve();
    return rm(join(pastaNotasFiscais(), arquivo), { force: true });
  }

  async anexarNota(id: string, file: Express.Multer.File) {
    const lancamento = await this.db.queryOne<{ valor: number; nf_arquivo: string | null }>(
      `SELECT valor::float AS valor, nf_arquivo FROM fin_lancamentos WHERE id = $1`,
      [id],
    );
    if (!lancamento) {
      await rm(file.path, { force: true });
      throw new NotFoundException('Lançamento não encontrado');
    }
    if (lancamento.valor >= 0) {
      await rm(file.path, { force: true });
      throw new BadRequestException('Nota fiscal só pode ser anexada a saídas');
    }
    // multer entrega o nome em latin1; converte para não corromper acentos.
    const nome = Buffer.from(file.originalname, 'latin1').toString('utf8');
    const atualizado = await this.db.queryOne(
      `UPDATE fin_lancamentos SET nf_arquivo = $2, nf_nome = $3, nf_mime_type = $4 WHERE id = $1
       RETURNING id, nf_nome, nf_mime_type`,
      [id, file.filename, nome, file.mimetype],
    );
    await this.apagarArquivoNota(lancamento.nf_arquivo);
    return atualizado;
  }

  async arquivoNota(id: string) {
    const nota = await this.db.queryOne<{ nf_arquivo: string; nf_nome: string; nf_mime_type: string }>(
      `SELECT nf_arquivo, nf_nome, nf_mime_type FROM fin_lancamentos WHERE id = $1 AND nf_arquivo IS NOT NULL`,
      [id],
    );
    if (!nota) throw new NotFoundException('Nota fiscal não encontrada');
    return {
      caminho: join(pastaNotasFiscais(), nota.nf_arquivo),
      nome: nota.nf_nome,
      mime_type: nota.nf_mime_type,
    };
  }

  async removerNota(id: string) {
    const nota = await this.arquivoNota(id);
    await this.db.query(
      `UPDATE fin_lancamentos SET nf_arquivo = NULL, nf_nome = NULL, nf_mime_type = NULL WHERE id = $1`,
      [id],
    );
    await rm(nota.caminho, { force: true });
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
    if (dto.conta_id) where.push(`l.conta_id = ${param(dto.conta_id)}`);
    if (dto.nota === 'com') where.push('l.nf_arquivo IS NOT NULL');
    if (dto.nota === 'sem') where.push('l.valor < 0 AND l.nf_arquivo IS NULL');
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
      where.push(`(l.descricao ILIKE ${p} OR l.historico ILIKE ${p} OR l.documento ILIKE ${p})`);
    }
    return { where: where.join(' AND '), params };
  }

  listLancamentos(dto: ListarLancamentosDto) {
    const { where, params } = this.filtro(dto);
    return this.db.query(
      `SELECT l.id, to_char(l.data, 'YYYY-MM-DD') AS data, l.valor::float AS valor, l.historico, l.descricao,
              l.documento, l.conta_id, l.nf_nome, l.nf_mime_type
       FROM fin_lancamentos l
       WHERE ${where}
       ORDER BY l.data DESC, l.fitid DESC`,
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
