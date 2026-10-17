import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { SalvarOficinaDto } from './oficinas.dto';

// Tabelas de opções simples (só nome) usadas no cadastro de pessoas.
const TABELAS_CADASTRO = {
  'areas-emprego': 'soc_areas_emprego',
  escolas: 'soc_escolas',
  auxilios: 'soc_auxilios',
} as const;

export type TipoCadastro = keyof typeof TABELAS_CADASTRO;
export const TIPOS_CADASTRO = Object.keys(TABELAS_CADASTRO) as TipoCadastro[];

@Injectable()
export class OficinasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll() {
    return this.db.query(
      `SELECT o.id, o.nome, o.descricao, o.created_at,
              (SELECT COUNT(*)::int FROM soc_pessoas_oficinas po WHERE po.oficina_id = o.id) AS total_pessoas
       FROM soc_oficinas o
       ORDER BY o.nome`,
    );
  }

  async create(dto: SalvarOficinaDto) {
    return this.db.queryOne(
      `INSERT INTO soc_oficinas (nome, descricao) VALUES ($1, $2)
       RETURNING id, nome, descricao, created_at`,
      [dto.nome.trim(), dto.descricao?.trim() || null],
    );
  }

  async update(id: string, dto: SalvarOficinaDto) {
    const oficina = await this.db.queryOne(
      `UPDATE soc_oficinas SET nome = $2, descricao = $3 WHERE id = $1
       RETURNING id, nome, descricao, created_at`,
      [id, dto.nome.trim(), dto.descricao?.trim() || null],
    );
    if (!oficina) throw new NotFoundException('Oficina não encontrada');
    return oficina;
  }

  async remove(id: string) {
    const removida = await this.db.queryOne(`DELETE FROM soc_oficinas WHERE id = $1 RETURNING id`, [id]);
    if (!removida) throw new NotFoundException('Oficina não encontrada');
  }

  async listCadastro(tipo: TipoCadastro) {
    return this.db.query(`SELECT id, nome FROM ${TABELAS_CADASTRO[tipo]} ORDER BY nome`);
  }

  // Se já existir um item com o mesmo nome (ignorando maiúsculas), devolve o existente.
  async createCadastro(tipo: TipoCadastro, nome: string) {
    const tabela = TABELAS_CADASTRO[tipo];
    const limpo = nome.trim().replace(/\s+/g, ' ');
    const existente = await this.db.queryOne(
      `SELECT id, nome FROM ${tabela} WHERE LOWER(nome) = LOWER($1)`,
      [limpo],
    );
    if (existente) return existente;
    return this.db.queryOne(`INSERT INTO ${tabela} (nome) VALUES ($1) RETURNING id, nome`, [limpo]);
  }
}
