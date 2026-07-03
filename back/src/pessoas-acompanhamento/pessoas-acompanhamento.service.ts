import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreatePessoaAcompanhamentoDto, UpdatePessoaAcompanhamentoDto } from './pessoas-acompanhamento.dto';

const CAMPOS = `id, familia_id, responsavel_id, nome, data_nascimento, genero, documento,
                telefone, nacionalidade, endereco, bairro, ativo, observacoes, created_at, updated_at`;

@Injectable()
export class PessoasAcompanhamentoService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(search?: string) {
    if (search) {
      return this.db.query(
        `SELECT ${CAMPOS} FROM pessoas_acompanhamento
         WHERE nome ILIKE $1
         ORDER BY nome`,
        [`%${search}%`],
      );
    }
    return this.db.query(`SELECT ${CAMPOS} FROM pessoas_acompanhamento ORDER BY nome`);
  }

  async findOne(id: string) {
    const pessoa = await this.db.queryOne(
      `SELECT ${CAMPOS} FROM pessoas_acompanhamento WHERE id = $1`,
      [id],
    );
    if (!pessoa) throw new NotFoundException('Pessoa não encontrada');
    return pessoa;
  }

  private async checkDuplicatas(telefone?: string, documento?: string, excludeId?: string) {
    if (telefone) {
      const t = await this.db.queryOne(
        `SELECT id, nome FROM pessoas_acompanhamento WHERE telefone = $1${excludeId ? ' AND id <> $2' : ''}`,
        excludeId ? [telefone, excludeId] : [telefone],
      );
      if (t) throw new ConflictException(`Telefone já cadastrado para "${t.nome}"`);
    }
    if (documento) {
      const d = await this.db.queryOne(
        `SELECT id, nome FROM pessoas_acompanhamento WHERE documento = $1${excludeId ? ' AND id <> $2' : ''}`,
        excludeId ? [documento, excludeId] : [documento],
      );
      if (d) throw new ConflictException(`Documento já cadastrado para "${d.nome}"`);
    }
  }

  async create(dto: CreatePessoaAcompanhamentoDto) {
    await this.checkDuplicatas(dto.telefone, dto.documento);
    return this.db.queryOne(
      `INSERT INTO pessoas_acompanhamento
         (nome, data_nascimento, genero, documento, telefone, nacionalidade, endereco, bairro, ativo, observacoes, responsavel_id, familia_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING ${CAMPOS}`,
      [
        dto.nome,
        dto.data_nascimento ?? null,
        dto.genero ?? null,
        dto.documento ?? null,
        dto.telefone ?? null,
        dto.nacionalidade ?? null,
        dto.endereco ?? null,
        dto.bairro ?? null,
        dto.ativo ?? true,
        dto.observacoes ?? null,
        dto.responsavel_id ?? null,
        dto.familia_id ?? null,
      ],
    );
  }

  async update(id: string, dto: UpdatePessoaAcompanhamentoDto) {
    await this.findOne(id);
    await this.checkDuplicatas(dto.telefone, dto.documento, id);
    return this.db.queryOne(
      `UPDATE pessoas_acompanhamento
       SET nome            = COALESCE($2, nome),
           data_nascimento = COALESCE($3, data_nascimento),
           genero          = COALESCE($4, genero),
           documento       = COALESCE($5, documento),
           telefone        = COALESCE($6, telefone),
           nacionalidade   = COALESCE($7, nacionalidade),
           endereco        = COALESCE($8, endereco),
           bairro          = COALESCE($9, bairro),
           ativo           = COALESCE($10, ativo),
           observacoes     = COALESCE($11, observacoes),
           responsavel_id  = COALESCE($12, responsavel_id),
           updated_at      = NOW()
       WHERE id = $1
       RETURNING ${CAMPOS}`,
      [
        id,
        dto.nome ?? null,
        dto.data_nascimento ?? null,
        dto.genero ?? null,
        dto.documento ?? null,
        dto.telefone ?? null,
        dto.nacionalidade ?? null,
        dto.endereco ?? null,
        dto.bairro ?? null,
        dto.ativo ?? null,
        dto.observacoes ?? null,
        dto.responsavel_id ?? null,
      ],
    );
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.db.query(`DELETE FROM pessoas_acompanhamento WHERE id = $1`, [id]);
  }
}
