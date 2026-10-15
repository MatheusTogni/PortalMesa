import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { CreateMovimentacaoDto, TipoMovimentacao, UpdateMovimentacaoDto } from './roupas.dto';

const COLUNAS = 'id, pessoa_id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios, valor, data_movimentacao, observacoes, created_at';
const CATEGORIA_VENDA = 'Venda de Roupas';

type MovimentacaoRow = {
  id: string;
  tipo: TipoMovimentacao;
  fin_lancamento_id: string | null;
};

@Injectable()
export class RoupasService {
  constructor(private readonly db: DatabaseService) {}

  private valorPorTipo(tipo: TipoMovimentacao, valor: number | undefined): number | null {
    if (tipo === 'doacao') return null;
    if (valor === undefined || valor === null) throw new BadRequestException('Informe o valor da venda');
    return valor;
  }

  private async categoriaVendaId(client: PoolClient): Promise<string> {
    const existente = await client.query<{ id: string }>(
      `SELECT id FROM fin_categorias WHERE LOWER(nome) = LOWER($1) ORDER BY created_at LIMIT 1`,
      [CATEGORIA_VENDA],
    );
    if (existente.rows[0]) return existente.rows[0].id;
    const criada = await client.query<{ id: string }>(
      `INSERT INTO fin_categorias (nome) VALUES ($1) RETURNING id`,
      [CATEGORIA_VENDA],
    );
    return criada.rows[0].id;
  }

  // Mantém o lançamento de entrada do financeiro espelhando a venda: cria, atualiza ou apaga conforme o tipo.
  private async sincronizarLancamento(client: PoolClient, mov: MovimentacaoRow) {
    if (mov.tipo !== 'venda') {
      if (mov.fin_lancamento_id) {
        await client.query(`DELETE FROM fin_lancamentos WHERE id = $1`, [mov.fin_lancamento_id]);
      }
      return;
    }

    if (mov.fin_lancamento_id) {
      const atualizado = await client.query(
        `UPDATE fin_lancamentos l
         SET valor = m.valor, data = m.data_movimentacao, descricao = 'Venda de roupas - ' || p.nome, updated_at = NOW()
         FROM rou_movimentacoes m
         JOIN rou_pessoas p ON p.id = m.pessoa_id
         WHERE m.id = $1 AND l.id = m.fin_lancamento_id`,
        [mov.id],
      );
      if (atualizado.rowCount) return;
    }

    const lancamento = await client.query<{ id: string }>(
      `INSERT INTO fin_lancamentos (categoria_id, tipo, descricao, valor, data)
       SELECT $2, 'entrada', 'Venda de roupas - ' || p.nome, m.valor, m.data_movimentacao
       FROM rou_movimentacoes m
       JOIN rou_pessoas p ON p.id = m.pessoa_id
       WHERE m.id = $1
       RETURNING id`,
      [mov.id, await this.categoriaVendaId(client)],
    );
    await client.query(
      `UPDATE rou_movimentacoes SET fin_lancamento_id = $2 WHERE id = $1`,
      [mov.id, lancamento.rows[0].id],
    );
  }

  async findAll() {
    return this.db.query(
      `SELECT m.id, m.tipo, m.qtd_roupas, m.qtd_calcados, m.qtd_acessorios, m.valor,
              m.data_movimentacao, m.observacoes, m.created_at,
              p.id AS pessoa_id, p.nome AS pessoa_nome
       FROM rou_movimentacoes m
       JOIN rou_pessoas p ON p.id = m.pessoa_id
       ORDER BY m.data_movimentacao DESC, p.nome`,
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
      doado_roupas: string;
      doado_calcados: string;
      doado_acessorios: string;
    }>(
      `SELECT
         COALESCE(SUM(qtd_roupas),     0) AS doado_roupas,
         COALESCE(SUM(qtd_calcados),   0) AS doado_calcados,
         COALESCE(SUM(qtd_acessorios), 0) AS doado_acessorios
       FROM rou_movimentacoes
       WHERE pessoa_id = $1 AND tipo = 'doacao'`,
      [pessoaId],
    );
    return {
      doado_roupas:       Number(row?.doado_roupas ?? 0),
      doado_calcados:     Number(row?.doado_calcados ?? 0),
      doado_acessorios:   Number(row?.doado_acessorios ?? 0),
    };
  }

  async create(dto: CreateMovimentacaoDto) {
    const tipo = dto.tipo ?? 'doacao';
    const valor = this.valorPorTipo(tipo, dto.valor);
    return this.db.withTransaction(async (client) => {
      const { rows } = await client.query<MovimentacaoRow>(
        `INSERT INTO rou_movimentacoes
           (pessoa_id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios, valor, data_movimentacao, observacoes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING ${COLUNAS}, fin_lancamento_id`,
        [
          dto.pessoa_id,
          tipo,
          dto.qtd_roupas,
          dto.qtd_calcados,
          dto.qtd_acessorios,
          valor,
          dto.data_movimentacao ?? new Date().toISOString().split('T')[0],
          dto.observacoes ?? null,
        ],
      );
      const { fin_lancamento_id, ...mov } = rows[0];
      await this.sincronizarLancamento(client, rows[0]);
      return mov;
    });
  }

  async update(id: string, dto: UpdateMovimentacaoDto) {
    const sets: string[] = []
    const values: unknown[] = []
    let i = 1

    if (dto.valor !== undefined && dto.tipo === undefined) {
      throw new BadRequestException('Informe o tipo junto com o valor')
    }

    if (dto.tipo !== undefined) {
      sets.push(`tipo = $${i++}`); values.push(dto.tipo)
      sets.push(`valor = $${i++}`); values.push(this.valorPorTipo(dto.tipo, dto.valor))
    }
    if (dto.qtd_roupas !== undefined)     { sets.push(`qtd_roupas = $${i++}`);     values.push(dto.qtd_roupas) }
    if (dto.qtd_calcados !== undefined)   { sets.push(`qtd_calcados = $${i++}`);   values.push(dto.qtd_calcados) }
    if (dto.qtd_acessorios !== undefined) { sets.push(`qtd_acessorios = $${i++}`); values.push(dto.qtd_acessorios) }
    if (dto.data_movimentacao !== undefined) { sets.push(`data_movimentacao = $${i++}`); values.push(dto.data_movimentacao) }
    if ('observacoes' in dto) { sets.push(`observacoes = $${i++}`); values.push(dto.observacoes ?? null) }

    if (sets.length === 0) throw new BadRequestException('Nenhum campo para atualizar')

    values.push(id)
    return this.db.withTransaction(async (client) => {
      const { rows } = await client.query<MovimentacaoRow>(
        `UPDATE rou_movimentacoes SET ${sets.join(', ')} WHERE id = $${i} RETURNING ${COLUNAS}, fin_lancamento_id`,
        values,
      )
      if (!rows[0]) throw new NotFoundException('Movimentação não encontrada')
      const { fin_lancamento_id, ...mov } = rows[0]
      await this.sincronizarLancamento(client, rows[0])
      return mov
    })
  }

  async remove(id: string) {
    await this.db.withTransaction(async (client) => {
      const { rows } = await client.query<{ fin_lancamento_id: string | null }>(
        `DELETE FROM rou_movimentacoes WHERE id = $1 RETURNING fin_lancamento_id`,
        [id],
      );
      if (!rows[0]) throw new NotFoundException('Movimentação não encontrada');
      if (rows[0].fin_lancamento_id) {
        await client.query(`DELETE FROM fin_lancamentos WHERE id = $1`, [rows[0].fin_lancamento_id]);
      }
    });
  }
}
