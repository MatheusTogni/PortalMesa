import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreatePessoaDto, UpdatePessoaDto } from './pessoas.dto';

@Injectable()
export class PessoasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(search?: string) {
    if (search) {
      return this.db.query(
        `SELECT id, nome, telefone, endereco, bairro, qtd_filhos, created_at
         FROM pessoas
         WHERE nome ILIKE $1
         ORDER BY nome`,
        [`%${search}%`],
      );
    }
    return this.db.query(
      `SELECT id, nome, telefone, endereco, bairro, qtd_filhos, created_at
       FROM pessoas
       ORDER BY nome`,
    );
  }

  async findOne(id: string) {
    const pessoa = await this.db.queryOne(
      `SELECT id, nome, telefone, endereco, bairro, qtd_filhos, created_at, updated_at
       FROM pessoas WHERE id = $1`,
      [id],
    );
    if (!pessoa) throw new NotFoundException('Pessoa não encontrada');
    return pessoa;
  }

  async create(dto: CreatePessoaDto) {
    return this.db.queryOne(
      `INSERT INTO pessoas (nome, telefone, endereco, bairro, qtd_filhos)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [dto.nome, dto.telefone ?? null, dto.endereco ?? null, dto.bairro ?? null, dto.qtd_filhos ?? 0],
    );
  }

  async update(id: string, dto: UpdatePessoaDto) {
    await this.findOne(id);
    return this.db.queryOne(
      `UPDATE pessoas
       SET nome        = COALESCE($2, nome),
           telefone    = COALESCE($3, telefone),
           endereco    = COALESCE($4, endereco),
           bairro      = COALESCE($5, bairro),
           qtd_filhos  = COALESCE($6, qtd_filhos),
           updated_at  = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, dto.nome ?? null, dto.telefone ?? null, dto.endereco ?? null, dto.bairro ?? null, dto.qtd_filhos ?? null],
    );
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.db.query(`DELETE FROM pessoas WHERE id = $1`, [id]);
  }
}
