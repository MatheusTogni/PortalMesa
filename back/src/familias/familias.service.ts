import { Injectable, NotFoundException } from '@nestjs/common';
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
    return this.db.queryOne(
      `INSERT INTO familias (nome) VALUES ($1)
       RETURNING id, nome, created_at`,
      [dto.nome],
    );
  }

  async update(id: string, dto: UpdateFamiliaDto) {
    await this.findOne(id);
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

    const pessoas = await this.db.query(
      `SELECT id, nome, telefone, 'pessoa' AS tipo FROM pessoas
       WHERE familia_id = $1 ORDER BY nome`,
      [familiaId],
    );

    const alunos = await this.db.query(
      `SELECT id, nome, telefone, 'aluno' AS tipo FROM alunos
       WHERE familia_id = $1 ORDER BY nome`,
      [familiaId],
    );

    return [...pessoas, ...alunos].sort((a: any, b: any) =>
      a.nome.localeCompare(b.nome),
    );
  }

  async vincularMembro(familiaId: string, membroId: string, tipo: string) {
    await this.findOne(familiaId);

    if (tipo === 'pessoa') {
      const pessoa = await this.db.queryOne(
        `SELECT id FROM pessoas WHERE id = $1`,
        [membroId],
      );
      if (!pessoa) throw new NotFoundException('Pessoa não encontrada');
      await this.db.query(
        `UPDATE pessoas SET familia_id = $1 WHERE id = $2`,
        [familiaId, membroId],
      );
    } else {
      const aluno = await this.db.queryOne(
        `SELECT id FROM alunos WHERE id = $1`,
        [membroId],
      );
      if (!aluno) throw new NotFoundException('Aluno não encontrado');
      await this.db.query(
        `UPDATE alunos SET familia_id = $1 WHERE id = $2`,
        [familiaId, membroId],
      );
    }
  }

  async desvincularMembro(membroId: string, tipo: string) {
    if (tipo === 'pessoa') {
      await this.db.query(
        `UPDATE pessoas SET familia_id = NULL WHERE id = $1`,
        [membroId],
      );
    } else {
      await this.db.query(
        `UPDATE alunos SET familia_id = NULL WHERE id = $1`,
        [membroId],
      );
    }
  }

  async buscarMembros(search: string) {
    const termo = `%${search}%`;
    const pessoas = await this.db.query(
      `SELECT id, nome, telefone, 'pessoa' AS tipo, familia_id FROM pessoas
       WHERE nome ILIKE $1 ORDER BY nome LIMIT 20`,
      [termo],
    );
    const alunos = await this.db.query(
      `SELECT id, nome, telefone, 'aluno' AS tipo, familia_id FROM alunos
       WHERE nome ILIKE $1 ORDER BY nome LIMIT 20`,
      [termo],
    );
    return [...pessoas, ...alunos].sort((a: any, b: any) =>
      a.nome.localeCompare(b.nome),
    );
  }
}
