import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { SalvarCriancaDto } from './criancas.dto';
import { oficinasAtivasJson, sincronizarInscricoes } from '../oficinas/inscricoes';

const SEM_ACENTO = (expr: string) =>
  `TRANSLATE(LOWER(${expr}), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc')`;

const CAMPOS = `c.id, c.nome, to_char(c.data_nascimento, 'YYYY-MM-DD') AS data_nascimento,
  c.escola_id, e.nome AS escola_nome, c.responsavel_nome, c.responsavel_telefone, c.observacoes,
  c.created_at, c.updated_at,
  COALESCE((SELECT json_agg(json_build_object('id', p.id, 'nome', p.nome, 'telefone', p.telefone) ORDER BY p.nome)
            FROM soc_criancas_responsaveis r JOIN soc_pessoas p ON p.id = r.pessoa_id
            WHERE r.crianca_id = c.id), '[]') AS responsaveis,
  ${oficinasAtivasJson('crianca_id', 'c.id')} AS oficinas`;

const vazio = (v?: string | null) => (v && v.trim() ? v.trim() : null);

@Injectable()
export class CriancasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(search?: string, limit?: number) {
    const params: unknown[] = [];
    const filtro = search?.trim();
    const where = filtro ? `WHERE ${SEM_ACENTO('c.nome')} LIKE ${SEM_ACENTO(`$${params.push(`%${filtro}%`)}`)}` : '';
    const corte = limit && limit > 0 ? `LIMIT $${params.push(limit)}` : '';
    return this.db.query(
      `SELECT ${CAMPOS}
       FROM soc_criancas c
       LEFT JOIN soc_escolas e ON e.id = c.escola_id
       ${where}
       ORDER BY c.nome
       ${corte}`,
      params,
    );
  }

  async findOne(id: string) {
    const crianca = await this.db.queryOne(
      `SELECT ${CAMPOS}
       FROM soc_criancas c
       LEFT JOIN soc_escolas e ON e.id = c.escola_id
       WHERE c.id = $1`,
      [id],
    );
    if (!crianca) throw new NotFoundException('Criança não encontrada');
    return crianca;
  }

  async create(dto: SalvarCriancaDto) {
    const id = await this.db.withTransaction(async (client) => {
      const campos = this.normalizar(dto);
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO soc_criancas (nome, data_nascimento, escola_id, responsavel_nome, responsavel_telefone, observacoes)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        campos,
      );
      await this.salvarVinculos(client, rows[0].id, dto);
      return rows[0].id;
    });
    return this.findOne(id);
  }

  async update(id: string, dto: SalvarCriancaDto) {
    await this.db.withTransaction(async (client) => {
      const { rowCount } = await client.query(
        `UPDATE soc_criancas
         SET nome = $2, data_nascimento = $3, escola_id = $4, responsavel_nome = $5,
             responsavel_telefone = $6, observacoes = $7, updated_at = NOW()
         WHERE id = $1`,
        [id, ...this.normalizar(dto)],
      );
      if (!rowCount) throw new NotFoundException('Criança não encontrada');
      await this.salvarVinculos(client, id, dto);
    });
    return this.findOne(id);
  }

  async remove(id: string) {
    const removida = await this.db.queryOne(`DELETE FROM soc_criancas WHERE id = $1 RETURNING id`, [id]);
    if (!removida) throw new NotFoundException('Criança não encontrada');
  }

  private normalizar(dto: SalvarCriancaDto) {
    const responsavelNome = vazio(dto.responsavel_nome);
    if (!dto.responsavel_ids?.length && !responsavelNome) {
      throw new BadRequestException('Informe um responsável: escolha uma pessoa cadastrada ou digite o nome');
    }
    return [
      dto.nome.trim(),
      dto.data_nascimento ?? null,
      dto.escola_id ?? null,
      responsavelNome,
      vazio(dto.responsavel_telefone),
      vazio(dto.observacoes),
    ];
  }

  private async salvarVinculos(client: PoolClient, criancaId: string, dto: SalvarCriancaDto) {
    await client.query(`DELETE FROM soc_criancas_responsaveis WHERE crianca_id = $1`, [criancaId]);
    if (dto.responsavel_ids?.length) {
      await client.query(
        `INSERT INTO soc_criancas_responsaveis (crianca_id, pessoa_id)
         SELECT $1, UNNEST($2::uuid[]) ON CONFLICT DO NOTHING`,
        [criancaId, dto.responsavel_ids],
      );
    }
    if (dto.oficina_ids) await sincronizarInscricoes(client, 'crianca_id', criancaId, dto.oficina_ids);
  }
}
