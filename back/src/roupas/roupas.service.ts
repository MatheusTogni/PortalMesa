import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateMovimentacaoDto } from './roupas.dto';

@Injectable()
export class RoupasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll() {
    return this.db.query(
      `SELECT m.id, m.tipo, m.qtd_roupas, m.qtd_calcados, m.qtd_acessorios,
              m.data_movimentacao, m.observacoes, m.created_at,
              p.id AS pessoa_id, p.nome AS pessoa_nome
       FROM movimentacoes_roupas m
       JOIN pessoas p ON p.id = m.pessoa_id
       ORDER BY m.data_movimentacao DESC, p.nome`,
    );
  }

  async findByPessoa(pessoaId: string) {
    return this.db.query(
      `SELECT id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios,
              data_movimentacao, observacoes, created_at
       FROM movimentacoes_roupas
       WHERE pessoa_id = $1
       ORDER BY data_movimentacao DESC`,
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
         COALESCE(SUM(CASE WHEN tipo = 'saida' THEN qtd_roupas     ELSE 0 END), 0) AS total_roupas,
         COALESCE(SUM(CASE WHEN tipo = 'saida' THEN qtd_calcados   ELSE 0 END), 0) AS total_calcados,
         COALESCE(SUM(CASE WHEN tipo = 'saida' THEN qtd_acessorios ELSE 0 END), 0) AS total_acessorios
       FROM movimentacoes_roupas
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
    return this.db.queryOne(
      `INSERT INTO movimentacoes_roupas
         (pessoa_id, tipo, qtd_roupas, qtd_calcados, qtd_acessorios, data_movimentacao, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        dto.pessoa_id,
        dto.tipo,
        dto.qtd_roupas,
        dto.qtd_calcados,
        dto.qtd_acessorios,
        dto.data_movimentacao ?? new Date().toISOString().split('T')[0],
        dto.observacoes ?? null,
      ],
    );
  }

  async remove(id: string) {
    const row = await this.db.queryOne(
      `DELETE FROM movimentacoes_roupas WHERE id = $1 RETURNING id`,
      [id],
    );
    if (!row) throw new NotFoundException('Movimentação não encontrada');
  }
}
