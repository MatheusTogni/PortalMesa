import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreatePessoaDto, UpdatePessoaDto } from './pessoas.dto';

@Injectable()
export class PessoasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(search?: string, limit?: number) {
    if (search) {
      return this.db.query(
        `SELECT id, nome, telefone, endereco, bairro, qtd_filhos, created_at
         FROM pessoas_roupas
         WHERE nome ILIKE $1
         ORDER BY nome`,
        [`%${search}%`],
      );
    }
    if (limit && limit > 0) {
      return this.db.query(
        `SELECT id, nome, telefone, endereco, bairro, qtd_filhos, created_at
         FROM pessoas_roupas
         ORDER BY created_at DESC
         LIMIT $1`,
        [limit],
      );
    }
    return this.db.query(
      `SELECT id, nome, telefone, endereco, bairro, qtd_filhos, created_at
       FROM pessoas_roupas
       ORDER BY nome`,
    );
  }

  async findOne(id: string) {
    const pessoa = await this.db.queryOne(
      `SELECT id, nome, telefone, endereco, bairro, qtd_filhos, created_at, updated_at
       FROM pessoas_roupas WHERE id = $1`,
      [id],
    );
    if (!pessoa) throw new NotFoundException('Pessoa não encontrada');
    return pessoa;
  }

  async create(dto: CreatePessoaDto) {
    return this.db.queryOne(
      `INSERT INTO pessoas_roupas (nome, telefone, endereco, bairro, qtd_filhos)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nome, telefone, endereco, bairro, qtd_filhos, created_at, updated_at`,
      [dto.nome, dto.telefone ?? null, dto.endereco ?? null, dto.bairro ?? null, dto.qtd_filhos ?? 0],
    );
  }

  async update(id: string, dto: UpdatePessoaDto) {
    await this.findOne(id);
    return this.db.queryOne(
      `UPDATE pessoas_roupas
       SET nome        = COALESCE($2, nome),
           telefone    = COALESCE($3, telefone),
           endereco    = COALESCE($4, endereco),
           bairro      = COALESCE($5, bairro),
           qtd_filhos  = COALESCE($6, qtd_filhos),
           updated_at  = NOW()
       WHERE id = $1
       RETURNING id, nome, telefone, endereco, bairro, qtd_filhos, created_at, updated_at`,
      [id, dto.nome ?? null, dto.telefone ?? null, dto.endereco ?? null, dto.bairro ?? null, dto.qtd_filhos ?? null],
    );
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.db.query(`DELETE FROM pessoas_roupas WHERE id = $1`, [id]);
  }

  async checkDuplicate(nome: string, telefone?: string, excludeId?: string): Promise<{ campo: string; nome: string } | null> {
    const excludeClause = excludeId ? `AND id != $2` : '';

    const porNome = await this.db.queryOne<{ nome: string }>(
      `SELECT nome FROM pessoas_roupas WHERE LOWER(TRIM(nome)) = LOWER(TRIM($1)) ${excludeClause}`,
      excludeId ? [nome, excludeId] : [nome],
    );
    if (porNome) return { campo: 'nome', nome: porNome.nome };

    if (telefone) {
      const telLimpo = telefone.replace(/\D/g, '');
      const porTel = await this.db.queryOne<{ nome: string }>(
        `SELECT nome FROM pessoas_roupas WHERE REGEXP_REPLACE(telefone, '\\D', '', 'g') = $1 ${excludeClause}`,
        excludeId ? [telLimpo, excludeId] : [telLimpo],
      );
      if (porTel) return { campo: 'telefone', nome: porTel.nome };
    }

    return null;
  }
}
