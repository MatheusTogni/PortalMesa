import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { PessoasService } from '../social/pessoas.service';
import { CreateMovimentacaoDto, TipoMovimentacao, UpdateMovimentacaoDto } from './roupas.dto';

const COLUNAS = 'id, pessoa_id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios, valor, credito_usado, data_movimentacao, observacoes, created_at';

// Vendas anteriores a esta data não contam para a exigência de cadastro completo:
// toda pessoa tem uma primeira venda "de aviso" na regra nova, mesmo com a ficha incompleta.
export const DATA_INICIO_REGRAS = '2026-10-16';

type SituacaoVenda = {
  retiradaNoMes: boolean;
  primeiraVenda: boolean;
  pendencias: string[];
  credito: number | null;
};

function hoje() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function mesPorExtenso(data: string) {
  const [y, m] = data.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

@Injectable()
export class RoupasService {
  constructor(
    private readonly db: DatabaseService,
    private readonly pessoasService: PessoasService,
  ) {}

  private valorPorTipo(tipo: TipoMovimentacao, valor: number | null | undefined): number | null {
    if (tipo === 'doacao') return null;
    if (valor === undefined || valor === null) throw new BadRequestException('Informe o valor da venda');
    return valor;
  }

  private async situacaoVenda(pessoaId: string, data: string, ignorarId?: string): Promise<SituacaoVenda> {
    const pessoa = await this.pessoasService.findOne(pessoaId);
    const row = await this.db.queryOne<{ retirada_no_mes: boolean; ja_vendeu: boolean }>(
      `SELECT
         EXISTS (SELECT 1 FROM rou_movimentacoes
                 WHERE pessoa_id = $1 AND id IS DISTINCT FROM $3::uuid
                   AND date_trunc('month', data_movimentacao) = date_trunc('month', $2::date)) AS retirada_no_mes,
         EXISTS (SELECT 1 FROM rou_movimentacoes
                 WHERE pessoa_id = $1 AND tipo = 'venda' AND id IS DISTINCT FROM $3::uuid
                   AND data_movimentacao >= $4::date) AS ja_vendeu`,
      [pessoaId, data, ignorarId ?? null, DATA_INICIO_REGRAS],
    );
    return {
      retiradaNoMes: !!row?.retirada_no_mes,
      primeiraVenda: !row?.ja_vendeu,
      pendencias: pessoa.pendencias,
      credito: pessoa.credito_brecho != null ? Number(pessoa.credito_brecho) : null,
    };
  }

  private motivosBloqueio(s: SituacaoVenda, data: string, tipo: TipoMovimentacao): string[] {
    const motivos: string[] = [];
    if (s.retiradaNoMes) motivos.push(`Esta pessoa já levou roupas em ${mesPorExtenso(data)} (limite de 1 vez por mês).`);
    if (tipo === 'venda' && !s.primeiraVenda && s.pendencias.length) {
      motivos.push('Cadastro incompleto: complete a ficha e os documentos no módulo Social.');
    }
    return motivos;
  }

  async elegibilidade(pessoaId: string, data?: string, ignorarId?: string, tipo: TipoMovimentacao = 'venda') {
    const dataRef = data ?? hoje();
    const s = await this.situacaoVenda(pessoaId, dataRef, ignorarId);
    const motivos = this.motivosBloqueio(s, dataRef, tipo);
    const ultima = await this.db.queryOne<{ tipo: TipoMovimentacao; data_movimentacao: string }>(
      `SELECT tipo, to_char(data_movimentacao, 'YYYY-MM-DD') AS data_movimentacao
       FROM rou_movimentacoes
       WHERE pessoa_id = $1 AND id IS DISTINCT FROM $2::uuid
       ORDER BY data_movimentacao DESC, created_at DESC
       LIMIT 1`,
      [pessoaId, ignorarId ?? null],
    );
    return {
      pode: motivos.length === 0,
      motivos,
      pendencias: s.pendencias,
      primeira_venda: s.primeiraVenda,
      credito: s.credito,
      ultima_retirada: ultima ? { tipo: ultima.tipo, data: ultima.data_movimentacao } : null,
    };
  }

  private async creditoDaPessoa(pessoaId: string): Promise<number> {
    const row = await this.db.queryOne<{ credito_brecho: string | null }>(
      `SELECT credito_brecho FROM soc_pessoas WHERE id = $1`,
      [pessoaId],
    );
    if (!row) throw new NotFoundException('Pessoa não encontrada');
    return Number(row.credito_brecho ?? 0);
  }

  async findAll() {
    return this.db.query(
      `SELECT m.id, m.tipo, m.qtd_roupas, m.qtd_calcados, m.qtd_acessorios, m.valor, m.credito_usado,
              m.data_movimentacao, m.observacoes, m.created_at,
              p.id AS pessoa_id, p.nome AS pessoa_nome
       FROM rou_movimentacoes m
       JOIN soc_pessoas p ON p.id = m.pessoa_id
       ORDER BY m.data_movimentacao DESC, p.nome`,
    );
  }

  async resumoMes() {
    return this.db.queryOne<{ vendas: number; doacoes: number }>(
      `SELECT COUNT(*) FILTER (WHERE tipo = 'venda')::int AS vendas,
              COUNT(*) FILTER (WHERE tipo = 'doacao')::int AS doacoes
       FROM rou_movimentacoes
       WHERE data_movimentacao >= date_trunc('month', CURRENT_DATE)
         AND data_movimentacao < date_trunc('month', CURRENT_DATE) + INTERVAL '1 month'`,
    );
  }

  async findByPessoa(pessoaId: string) {
    return this.db.query(
      `SELECT ${COLUNAS}
       FROM rou_movimentacoes
       WHERE pessoa_id = $1
       ORDER BY data_movimentacao DESC, created_at DESC`,
      [pessoaId],
    );
  }

  async totalByPessoa(pessoaId: string) {
    const row = await this.db.queryOne<{
      total_roupas: string;
      total_calcados: string;
      total_acessorios: string;
    }>(
      `SELECT
         COALESCE(SUM(qtd_roupas),     0) AS total_roupas,
         COALESCE(SUM(qtd_calcados),   0) AS total_calcados,
         COALESCE(SUM(qtd_acessorios), 0) AS total_acessorios
       FROM rou_movimentacoes
       WHERE pessoa_id = $1`,
      [pessoaId],
    );
    return {
      total_roupas:     Number(row?.total_roupas ?? 0),
      total_calcados:   Number(row?.total_calcados ?? 0),
      total_acessorios: Number(row?.total_acessorios ?? 0),
    };
  }

  async create(dto: CreateMovimentacaoDto) {
    const tipo = dto.tipo ?? 'venda';
    const valor = this.valorPorTipo(tipo, dto.valor);
    const data = dto.data_movimentacao ?? hoje();

    let creditoUsado: number | null = null;
    if (tipo === 'venda') {
      creditoUsado = Math.min(valor!, await this.creditoDaPessoa(dto.pessoa_id));
    }

    return this.db.queryOne(
      `INSERT INTO rou_movimentacoes
         (pessoa_id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios, valor, credito_usado, data_movimentacao, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING ${COLUNAS}`,
      [
        dto.pessoa_id,
        tipo,
        dto.qtd_roupas,
        dto.qtd_calcados,
        dto.qtd_acessorios,
        valor,
        creditoUsado,
        data,
        dto.observacoes ?? null,
      ],
    );
  }

  async update(id: string, dto: UpdateMovimentacaoDto) {
    const atual = await this.db.queryOne<{
      pessoa_id: string;
      tipo: TipoMovimentacao;
      valor: string | null;
      credito_usado: string | null;
      data: string;
    }>(
      `SELECT pessoa_id, tipo, valor, credito_usado, to_char(data_movimentacao, 'YYYY-MM-DD') AS data
       FROM rou_movimentacoes WHERE id = $1`,
      [id],
    );
    if (!atual) throw new NotFoundException('Movimentação não encontrada');

    if (dto.valor !== undefined && dto.tipo === undefined) {
      throw new BadRequestException('Informe o tipo junto com o valor');
    }

    const tipo = dto.tipo ?? atual.tipo;
    const valor = dto.tipo !== undefined
      ? this.valorPorTipo(tipo, dto.valor)
      : (atual.valor != null ? Number(atual.valor) : null);
    const data = dto.data_movimentacao ?? atual.data;

    let creditoUsado: number | null = null;
    if (tipo === 'venda') {
      const mudouValor = atual.tipo !== 'venda' || Number(atual.valor) !== valor;
      if (mudouValor) {
        creditoUsado = Math.min(valor!, await this.creditoDaPessoa(atual.pessoa_id));
      } else {
        creditoUsado = atual.credito_usado != null ? Number(atual.credito_usado) : null;
      }
    }

    return this.db.queryOne(
      `UPDATE rou_movimentacoes
       SET tipo = $2, valor = $3, credito_usado = $4, data_movimentacao = $5,
           qtd_roupas     = COALESCE($6, qtd_roupas),
           qtd_calcados   = COALESCE($7, qtd_calcados),
           qtd_acessorios = COALESCE($8, qtd_acessorios),
           observacoes    = CASE WHEN $9 THEN $10 ELSE observacoes END
       WHERE id = $1
       RETURNING ${COLUNAS}`,
      [
        id,
        tipo,
        valor,
        creditoUsado,
        data,
        dto.qtd_roupas ?? null,
        dto.qtd_calcados ?? null,
        dto.qtd_acessorios ?? null,
        'observacoes' in dto,
        dto.observacoes ?? null,
      ],
    );
  }

  async remove(id: string) {
    const removida = await this.db.queryOne(`DELETE FROM rou_movimentacoes WHERE id = $1 RETURNING id`, [id]);
    if (!removida) throw new NotFoundException('Movimentação não encontrada');
  }
}
