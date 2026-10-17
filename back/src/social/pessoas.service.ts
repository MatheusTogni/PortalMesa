import { Injectable, NotFoundException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { rm } from 'fs/promises';
import { DatabaseService } from '../database/database.service';
import { SalvarPessoaDto } from './pessoas.dto';
import { pastaPessoa } from './uploads';

const SEM_ACENTO = (expr: string) =>
  `TRANSLATE(LOWER(${expr}), 'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc')`;

const CAMPOS_LISTA = 'id, nome, telefone, endereco, bairro, qtd_filhos, created_at';

const CAMPOS_FICHA = `p.id, p.nome, p.telefone, p.endereco, p.bairro, p.qtd_filhos, p.data_nascimento,
  p.estado_civil, p.trabalha, p.local_trabalho, p.faixa_renda, p.desempregado_desde, p.procura_emprego,
  p.area_emprego_id, a.nome AS area_emprego_nome, p.participa_oficina, p.recebe_auxilio, p.credito_brecho,
  p.created_at, p.updated_at`;

export type PessoaFicha = Record<string, any> & {
  id: string;
  nome: string;
  filhos: { nome: string }[];
  oficinas: { id: string; nome: string }[];
  auxilios: { id: string; nome: string }[];
  documentos: { tipo: string }[];
  pendencias: string[];
};

const vazio = (v?: string | null) => (v && v.trim() ? v.trim() : null);

// Lista o que falta para o cadastro ser considerado completo (regra do brechó).
export function pendenciasCadastro(p: Omit<PessoaFicha, 'pendencias'>): string[] {
  const faltas: string[] = [];
  if (!p.data_nascimento) faltas.push('Data de nascimento');
  if (!p.telefone) faltas.push('Telefone');
  if (!p.endereco) faltas.push('Endereço');
  if (!p.bairro) faltas.push('Bairro');
  if (!p.estado_civil) faltas.push('Estado civil');

  if (p.trabalha === null) faltas.push('Se trabalha');
  if (p.trabalha === true) {
    if (!p.local_trabalho) faltas.push('Local de trabalho');
    if (!p.faixa_renda) faltas.push('Faixa de renda');
  }
  if (p.trabalha === false) {
    if (!p.desempregado_desde) faltas.push('Desde quando está desempregado');
    if (p.procura_emprego === null) faltas.push('Se procura emprego');
    if (p.procura_emprego === true && !p.area_emprego_id) faltas.push('Área em que procura emprego');
  }

  if (p.filhos.length < (p.qtd_filhos ?? 0)) faltas.push('Nome dos filhos');

  if (p.participa_oficina === null) faltas.push('Se participa de oficina');
  if (p.participa_oficina === true && p.oficinas.length === 0) faltas.push('Oficinas que participa');
  if (p.recebe_auxilio === null) faltas.push('Se recebe auxílio');
  if (p.recebe_auxilio === true && p.auxilios.length === 0) faltas.push('Auxílios que recebe');

  if (!p.documentos.some((d) => d.tipo === 'rg_cpf')) faltas.push('Documento RG ou CPF');
  if (!p.documentos.some((d) => d.tipo === 'comprovante_residencia')) faltas.push('Comprovante de residência');
  return faltas;
}

@Injectable()
export class PessoasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(search?: string, limit?: number) {
    if (search) {
      return this.db.query(
        `SELECT ${CAMPOS_LISTA}
         FROM soc_pessoas
         WHERE ${SEM_ACENTO('nome')} LIKE ${SEM_ACENTO('$1')}
         ORDER BY nome`,
        [`%${search.trim()}%`],
      );
    }
    if (limit && limit > 0) {
      return this.db.query(
        `SELECT ${CAMPOS_LISTA}
         FROM soc_pessoas
         ORDER BY created_at DESC
         LIMIT $1`,
        [limit],
      );
    }
    return this.db.query(`SELECT ${CAMPOS_LISTA} FROM soc_pessoas ORDER BY nome`);
  }

  async findOne(id: string): Promise<PessoaFicha> {
    const pessoa = await this.db.queryOne(
      `SELECT ${CAMPOS_FICHA}
       FROM soc_pessoas p
       LEFT JOIN soc_areas_emprego a ON a.id = p.area_emprego_id
       WHERE p.id = $1`,
      [id],
    );
    if (!pessoa) throw new NotFoundException('Pessoa não encontrada');

    const [filhos, oficinas, auxilios, documentos] = await Promise.all([
      this.db.query(
        `SELECT f.id, f.nome, f.data_nascimento, f.escola_id, e.nome AS escola_nome
         FROM soc_filhos f
         LEFT JOIN soc_escolas e ON e.id = f.escola_id
         WHERE f.pessoa_id = $1
         ORDER BY f.created_at, f.nome`,
        [id],
      ),
      this.db.query(
        `SELECT o.id, o.nome FROM soc_pessoas_oficinas po
         JOIN soc_oficinas o ON o.id = po.oficina_id
         WHERE po.pessoa_id = $1 ORDER BY o.nome`,
        [id],
      ),
      this.db.query(
        `SELECT a.id, a.nome FROM soc_pessoas_auxilios pa
         JOIN soc_auxilios a ON a.id = pa.auxilio_id
         WHERE pa.pessoa_id = $1 ORDER BY a.nome`,
        [id],
      ),
      this.db.query(
        `SELECT id, tipo, nome_original, mime_type, tamanho, created_at
         FROM soc_documentos WHERE pessoa_id = $1 ORDER BY created_at DESC`,
        [id],
      ),
    ]);

    const ficha = { ...pessoa, filhos, oficinas, auxilios, documentos };
    return { ...ficha, pendencias: pendenciasCadastro(ficha) };
  }

  async create(dto: SalvarPessoaDto) {
    const id = await this.db.withTransaction(async (client) => {
      const campos = this.normalizar(dto);
      const colunas = Object.keys(campos);
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO soc_pessoas (${colunas.join(', ')})
         VALUES (${colunas.map((_, i) => `$${i + 1}`).join(', ')})
         RETURNING id`,
        Object.values(campos),
      );
      await this.salvarVinculos(client, rows[0].id, dto);
      return rows[0].id;
    });
    return this.findOne(id);
  }

  async update(id: string, dto: SalvarPessoaDto) {
    await this.db.withTransaction(async (client) => {
      const campos = this.normalizar(dto);
      const colunas = Object.keys(campos);
      const { rowCount } = await client.query(
        `UPDATE soc_pessoas
         SET ${colunas.map((c, i) => `${c} = $${i + 2}`).join(', ')}, updated_at = NOW()
         WHERE id = $1`,
        [id, ...Object.values(campos)],
      );
      if (!rowCount) throw new NotFoundException('Pessoa não encontrada');
      await this.salvarVinculos(client, id, dto);
    });
    return this.findOne(id);
  }

  async remove(id: string) {
    const { length } = await this.db.query(`DELETE FROM soc_pessoas WHERE id = $1 RETURNING id`, [id]);
    if (!length) throw new NotFoundException('Pessoa não encontrada');
    await rm(pastaPessoa(id), { recursive: true, force: true });
  }

  async checkDuplicate(nome?: string, telefone?: string, excludeId?: string): Promise<{ campo: string; nome: string } | null> {
    const excludeClause = excludeId ? `AND id != $2` : '';

    if (nome) {
      const porNome = await this.db.queryOne<{ nome: string }>(
        `SELECT nome FROM soc_pessoas WHERE LOWER(TRIM(nome)) = LOWER(TRIM($1)) ${excludeClause}`,
        excludeId ? [nome, excludeId] : [nome],
      );
      if (porNome) return { campo: 'nome', nome: porNome.nome };
    }

    if (telefone) {
      const telLimpo = telefone.replace(/\D/g, '');
      const porTel = await this.db.queryOne<{ nome: string }>(
        `SELECT nome FROM soc_pessoas WHERE REGEXP_REPLACE(telefone, '\\D', '', 'g') = $1 ${excludeClause}`,
        excludeId ? [telLimpo, excludeId] : [telLimpo],
      );
      if (porTel) return { campo: 'telefone', nome: porTel.nome };
    }

    return null;
  }

  // Zera os campos que não se aplicam à resposta (ex.: renda de quem não trabalha).
  private normalizar(dto: SalvarPessoaDto) {
    const trabalha = dto.trabalha ?? null;
    const procura = trabalha === false ? dto.procura_emprego ?? null : null;
    return {
      nome: dto.nome.trim(),
      telefone: vazio(dto.telefone),
      endereco: vazio(dto.endereco),
      bairro: vazio(dto.bairro),
      qtd_filhos: dto.qtd_filhos ?? 0,
      data_nascimento: dto.data_nascimento ?? null,
      estado_civil: dto.estado_civil ?? null,
      trabalha,
      local_trabalho: trabalha === true ? vazio(dto.local_trabalho) : null,
      faixa_renda: trabalha === true ? dto.faixa_renda ?? null : null,
      desempregado_desde: trabalha === false ? dto.desempregado_desde ?? null : null,
      procura_emprego: procura,
      area_emprego_id: procura === true ? dto.area_emprego_id ?? null : null,
      participa_oficina: dto.participa_oficina ?? null,
      recebe_auxilio: dto.recebe_auxilio ?? null,
      credito_brecho: dto.credito_brecho ?? null,
    };
  }

  private async salvarVinculos(client: PoolClient, pessoaId: string, dto: SalvarPessoaDto) {
    await client.query(`DELETE FROM soc_filhos WHERE pessoa_id = $1`, [pessoaId]);
    for (const filho of (dto.filhos ?? []).slice(0, dto.qtd_filhos ?? 0)) {
      await client.query(
        `INSERT INTO soc_filhos (pessoa_id, nome, data_nascimento, escola_id) VALUES ($1, $2, $3, $4)`,
        [pessoaId, filho.nome.trim(), filho.data_nascimento ?? null, filho.escola_id ?? null],
      );
    }

    await client.query(`DELETE FROM soc_pessoas_oficinas WHERE pessoa_id = $1`, [pessoaId]);
    if (dto.participa_oficina === true && dto.oficina_ids?.length) {
      await client.query(
        `INSERT INTO soc_pessoas_oficinas (pessoa_id, oficina_id)
         SELECT $1, UNNEST($2::uuid[]) ON CONFLICT DO NOTHING`,
        [pessoaId, dto.oficina_ids],
      );
    }

    await client.query(`DELETE FROM soc_pessoas_auxilios WHERE pessoa_id = $1`, [pessoaId]);
    if (dto.recebe_auxilio === true && dto.auxilio_ids?.length) {
      await client.query(
        `INSERT INTO soc_pessoas_auxilios (pessoa_id, auxilio_id)
         SELECT $1, UNNEST($2::uuid[]) ON CONFLICT DO NOTHING`,
        [pessoaId, dto.auxilio_ids],
      );
    }
  }
}
