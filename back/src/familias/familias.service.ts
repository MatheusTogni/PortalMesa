import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateFamiliaDto, UpdateFamiliaDto } from './familias.dto';

@Injectable()
export class FamiliasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(search?: string) {
    if (search) {
      return this.db.query(
        `SELECT id, nome, created_at FROM familias
         WHERE nome ILIKE $1
         ORDER BY nome`,
        [`%${search}%`],
      );
    }
    return this.db.query(
      `SELECT id, nome, created_at FROM familias ORDER BY nome`,
    );
  }

  async findOne(id: string) {
    const familia = await this.db.queryOne(
      `SELECT id, nome, created_at FROM familias WHERE id = $1`,
      [id],
    );
    if (!familia) throw new NotFoundException('Família não encontrada');
    return familia;
  }

  async create(dto: CreateFamiliaDto) {
    const existente = await this.db.queryOne(
      `SELECT id FROM familias WHERE LOWER(nome) = LOWER($1)`,
      [dto.nome],
    );
    if (existente) throw new ConflictException('Já existe uma família com esse nome');
    return this.db.queryOne(
      `INSERT INTO familias (nome) VALUES ($1)
       RETURNING id, nome, created_at`,
      [dto.nome],
    );
  }

  async update(id: string, dto: UpdateFamiliaDto) {
    await this.findOne(id);
    if (dto.nome) {
      const existente = await this.db.queryOne(
        `SELECT id FROM familias WHERE LOWER(nome) = LOWER($1) AND id <> $2`,
        [dto.nome, id],
      );
      if (existente) throw new ConflictException('Já existe uma família com esse nome');
    }
    return this.db.queryOne(
      `UPDATE familias SET nome = COALESCE($2, nome) WHERE id = $1
       RETURNING id, nome, created_at`,
      [id, dto.nome ?? null],
    );
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.db.query(`DELETE FROM familias WHERE id = $1`, [id]);
  }

  async findMembros(familiaId: string) {
    await this.findOne(familiaId);

    return this.db.query(
      `SELECT id, nome, telefone FROM pessoas_acompanhamento WHERE familia_id = $1
       ORDER BY nome`,
      [familiaId],
    );
  }

  async vincularMembro(familiaId: string, membroId: string) {
    await this.findOne(familiaId);

    const pessoa = await this.db.queryOne(
      `SELECT id FROM pessoas_acompanhamento WHERE id = $1`,
      [membroId],
    );
    if (!pessoa) throw new NotFoundException('Pessoa não encontrada');
    await this.db.query(
      `UPDATE pessoas_acompanhamento SET familia_id = $1 WHERE id = $2`,
      [familiaId, membroId],
    );
  }

  async desvincularMembro(membroId: string) {
    await this.db.query(
      `UPDATE pessoas_acompanhamento SET familia_id = NULL WHERE id = $1`,
      [membroId],
    );
  }

  async buscarMembros(search: string) {
    const termo = `%${search}%`;
    return this.db.query(
      `SELECT id, nome, telefone, familia_id FROM pessoas_acompanhamento
       WHERE nome ILIKE $1
       ORDER BY nome LIMIT 40`,
      [termo],
    );
  }
}
