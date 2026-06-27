import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateMovimentacaoDto, UpdateMovimentacaoDto } from './roupas.dto';

@Injectable()
export class RoupasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll() {
    return this.db.query(
      `SELECT m.id, m.tipo, m.qtd_roupas, m.qtd_calcados, m.qtd_acessorios,
              m.data_movimentacao, m.observacoes, m.created_at,
              p.id AS pessoa_id, p.nome AS pessoa_nome
       FROM movimentacoes_roupas m
       JOIN pessoas_roupas p ON p.id = m.pessoa_id
       ORDER BY m.data_movimentacao DESC, p.nome`,
    );
  }

  async findByPessoa(pessoaId: string) {
    return this.db.query(
      `SELECT id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios,
              data_movimentacao, observacoes, created_at
       FROM movimentacoes_roupas
       WHERE pessoa_id = $1
       ORDER BY data_movimentacao DESC, created_at DESC`,
      [pessoaId],
    );
  }

  async totalByPessoa(pessoaId: string) {
    const row = await this.db.queryOne<{
      saida_roupas: string;
      saida_calcados: string;
      saida_acessorios: string;
    }>(
      `SELECT
         COALESCE(SUM(qtd_roupas),     0) AS saida_roupas,
         COALESCE(SUM(qtd_calcados),   0) AS saida_calcados,
         COALESCE(SUM(qtd_acessorios), 0) AS saida_acessorios
       FROM movimentacoes_roupas
       WHERE pessoa_id = $1 AND tipo = 'saida'`,
      [pessoaId],
    );
    return {
      saida_roupas:       Number(row?.saida_roupas ?? 0),
      saida_calcados:     Number(row?.saida_calcados ?? 0),
      saida_acessorios:   Number(row?.saida_acessorios ?? 0),
    };
  }

  async create(dto: CreateMovimentacaoDto) {
    return this.db.queryOne(
      `INSERT INTO movimentacoes_roupas
         (pessoa_id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios, data_movimentacao, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, pessoa_id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios, data_movimentacao, observacoes, created_at`,
      [
        dto.pessoa_id,
        'saida',
        dto.qtd_roupas,
        dto.qtd_calcados,
        dto.qtd_acessorios,
        dto.data_movimentacao ?? new Date().toISOString().split('T')[0],
        dto.observacoes ?? null,
      ],
    );
  }

  async update(id: string, dto: UpdateMovimentacaoDto) {
    const sets: string[] = []
    const values: unknown[] = []
    let i = 1

    if (dto.qtd_roupas !== undefined)     { sets.push(`qtd_roupas = $${i++}`);     values.push(dto.qtd_roupas) }
    if (dto.qtd_calcados !== undefined)   { sets.push(`qtd_calcados = $${i++}`);   values.push(dto.qtd_calcados) }
    if (dto.qtd_acessorios !== undefined) { sets.push(`qtd_acessorios = $${i++}`); values.push(dto.qtd_acessorios) }
    if (dto.data_movimentacao !== undefined) { sets.push(`data_movimentacao = $${i++}`); values.push(dto.data_movimentacao) }
    if ('observacoes' in dto) { sets.push(`observacoes = $${i++}`); values.push(dto.observacoes ?? null) }

    if (sets.length === 0) throw new Error('Nenhum campo para atualizar')

    values.push(id)
    const row = await this.db.queryOne(
      `UPDATE movimentacoes_roupas SET ${sets.join(', ')} WHERE id = $${i} RETURNING id, pessoa_id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios, data_movimentacao, observacoes, created_at`,
      values,
    )
    if (!row) throw new NotFoundException('Movimentação não encontrada')
    return row
  }

  async remove(id: string) {
    const row = await this.db.queryOne(
      `DELETE FROM movimentacoes_roupas WHERE id = $1 RETURNING id`,
      [id],
    );
    if (!row) throw new NotFoundException('Movimentação não encontrada');
  }
}
