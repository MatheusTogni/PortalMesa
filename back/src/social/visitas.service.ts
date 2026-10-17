import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateVisitaDto, UpdateVisitaDto } from './visitas.dto';

const SELECT_VISITA = `SELECT v.id, v.pessoa_id, p.nome AS pessoa_nome, v.data_hora, v.relato,
                              v.usuario_id, u.nome AS usuario_nome, v.created_at
                       FROM soc_visitas v
                       JOIN soc_pessoas p ON p.id = v.pessoa_id
                       LEFT JOIN sis_usuarios u ON u.id = v.usuario_id`;

@Injectable()
export class VisitasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(pessoaId?: string) {
    if (pessoaId) {
      return this.db.query(`${SELECT_VISITA} WHERE v.pessoa_id = $1 ORDER BY v.data_hora DESC`, [pessoaId]);
    }
    return this.db.query(`${SELECT_VISITA} ORDER BY v.data_hora DESC`);
  }

  private async findOne(id: string) {
    const visita = await this.db.queryOne(`${SELECT_VISITA} WHERE v.id = $1`, [id]);
    if (!visita) throw new NotFoundException('Visita não encontrada');
    return visita;
  }

  async create(dto: CreateVisitaDto, usuarioId: string) {
    const pessoa = await this.db.queryOne(`SELECT id FROM soc_pessoas WHERE id = $1`, [dto.pessoa_id]);
    if (!pessoa) throw new NotFoundException('Pessoa não encontrada');
    const criada = await this.db.queryOne<{ id: string }>(
      `INSERT INTO soc_visitas (pessoa_id, data_hora, relato, usuario_id)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [dto.pessoa_id, dto.data_hora, dto.relato.trim(), usuarioId],
    );
    return this.findOne(criada!.id);
  }

  async update(id: string, dto: UpdateVisitaDto) {
    const atualizada = await this.db.queryOne(
      `UPDATE soc_visitas
       SET data_hora = COALESCE($2, data_hora),
           relato    = COALESCE($3, relato)
       WHERE id = $1 RETURNING id`,
      [id, dto.data_hora ?? null, dto.relato?.trim() ?? null],
    );
    if (!atualizada) throw new NotFoundException('Visita não encontrada');
    return this.findOne(id);
  }

  async remove(id: string) {
    const removida = await this.db.queryOne(`DELETE FROM soc_visitas WHERE id = $1 RETURNING id`, [id]);
    if (!removida) throw new NotFoundException('Visita não encontrada');
  }
}
