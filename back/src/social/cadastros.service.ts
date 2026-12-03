import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

// Listas de opções simples (só nome) usadas nos cadastros do social.
const TABELAS_CADASTRO = {
  'areas-emprego': 'soc_areas_emprego',
  escolas: 'soc_escolas',
  auxilios: 'soc_auxilios',
} as const;

export type TipoCadastro = keyof typeof TABELAS_CADASTRO;
export const TIPOS_CADASTRO = Object.keys(TABELAS_CADASTRO) as TipoCadastro[];

const limparNome = (nome: string) => nome.trim().replace(/\s+/g, ' ');

@Injectable()
export class CadastrosService {
  constructor(private readonly db: DatabaseService) {}

  async list(tipo: TipoCadastro) {
    return this.db.query(`SELECT id, nome FROM ${TABELAS_CADASTRO[tipo]} ORDER BY nome`);
  }

  // Se já existir um item com o mesmo nome (ignorando maiúsculas), devolve o existente.
  async create(tipo: TipoCadastro, nome: string) {
    const tabela = TABELAS_CADASTRO[tipo];
    const limpo = limparNome(nome);
    const existente = await this.db.queryOne(
      `SELECT id, nome FROM ${tabela} WHERE LOWER(nome) = LOWER($1)`,
      [limpo],
    );
    if (existente) return existente;
    return this.db.queryOne(`INSERT INTO ${tabela} (nome) VALUES ($1) RETURNING id, nome`, [limpo]);
  }

  async update(tipo: TipoCadastro, id: string, nome: string) {
    const tabela = TABELAS_CADASTRO[tipo];
    const limpo = limparNome(nome);
    const duplicado = await this.db.queryOne(
      `SELECT id FROM ${tabela} WHERE LOWER(nome) = LOWER($1) AND id <> $2`,
      [limpo, id],
    );
    if (duplicado) throw new ConflictException('Já existe um item com esse nome');
    const item = await this.db.queryOne(
      `UPDATE ${tabela} SET nome = $2 WHERE id = $1 RETURNING id, nome`,
      [id, limpo],
    );
    if (!item) throw new NotFoundException('Item não encontrado');
    return item;
  }

  async remove(tipo: TipoCadastro, id: string) {
    const removido = await this.db.queryOne(
      `DELETE FROM ${TABELAS_CADASTRO[tipo]} WHERE id = $1 RETURNING id`,
      [id],
    );
    if (!removido) throw new NotFoundException('Item não encontrado');
  }
}
