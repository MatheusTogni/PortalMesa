import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import {
  CreateAtividadeDto, UpdateAtividadeDto,
  CreateAlunoDto, UpdateAlunoDto,
  VincularAlunoAtividadeDto,
  CreateChamadaDto, UpdateChamadaDto,
} from './atividades.dto';

@Injectable()
export class AtividadesService {
  constructor(private readonly db: DatabaseService) {}

  // ─── Atividades ───────────────────────────────────────────────────────────────

  async findAllAtividades(modulo?: string) {
    const where = modulo ? `WHERE e.modulo = $1` : '';
    const params = modulo ? [modulo] : [];
    return this.db.query(
      `SELECT e.*, COUNT(aa.aluno_id)::int AS total_alunos
       FROM atividades e
       LEFT JOIN alunos_atividades aa ON aa.atividade_id = e.id AND aa.ativo = true
       ${where}
       GROUP BY e.id
       ORDER BY e.nome`,
      params,
    );
  }

  async findOneAtividade(id: string) {
    const row = await this.db.queryOne(
      `SELECT e.*, COUNT(aa.aluno_id)::int AS total_alunos
       FROM atividades e
       LEFT JOIN alunos_atividades aa ON aa.atividade_id = e.id AND aa.ativo = true
       WHERE e.id = $1
       GROUP BY e.id`,
      [id],
    );
    if (!row) throw new NotFoundException('Atividade não encontrada');
    return row;
  }

  async createAtividade(dto: CreateAtividadeDto) {
    return this.db.queryOne(
      `INSERT INTO atividades (nome, modulo, descricao, local, horario)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nome, modulo, descricao, local, horario, ativo, created_at, updated_at`,
      [dto.nome, dto.modulo, dto.descricao ?? null, dto.local ?? null, dto.horario ?? null],
    );
  }

  async updateAtividade(id: string, dto: UpdateAtividadeDto) {
    const sets: string[] = [];
    const values: unknown[] = [];
    let i = 1;

    if (dto.nome !== undefined)      { sets.push(`nome = $${i++}`);      values.push(dto.nome) }
    if (dto.descricao !== undefined)  { sets.push(`descricao = $${i++}`);  values.push(dto.descricao) }
    if (dto.local !== undefined)     { sets.push(`local = $${i++}`);     values.push(dto.local) }
    if (dto.horario !== undefined)   { sets.push(`horario = $${i++}`);   values.push(dto.horario) }
    if (dto.ativo !== undefined)     { sets.push(`ativo = $${i++}`);     values.push(dto.ativo) }

    if (sets.length === 0) throw new Error('Nenhum campo para atualizar');

    sets.push(`updated_at = NOW()`);
    values.push(id);
    const row = await this.db.queryOne(
      `UPDATE atividades SET ${sets.join(', ')} WHERE id = $${i} RETURNING id, nome, modulo, descricao, local, horario, ativo, created_at, updated_at`,
      values,
    );
    if (!row) throw new NotFoundException('Atividade não encontrada');
    return row;
  }

  async removeAtividade(id: string) {
    const row = await this.db.queryOne(
      `DELETE FROM atividades WHERE id = $1 RETURNING id`,
      [id],
    );
    if (!row) throw new NotFoundException('Atividade não encontrada');
  }

  // ─── Alunos ──────────────────────────────────────────────────────────────────

  async findAllAlunos(search?: string) {
    const cols = `id, nome, telefone, endereco, bairro, data_nascimento, responsavel, telefone_responsavel, observacoes, ativo, created_at, updated_at`;
    if (search) {
      return this.db.query(
        `SELECT ${cols} FROM alunos WHERE nome ILIKE $1 AND ativo = true ORDER BY nome`,
        [`%${search}%`],
      );
    }
    return this.db.query(
      `SELECT ${cols} FROM alunos WHERE ativo = true ORDER BY nome`,
    );
  }

  async findOneAluno(id: string) {
    const row = await this.db.queryOne(
      `SELECT id, nome, telefone, endereco, bairro, data_nascimento, responsavel, telefone_responsavel, observacoes, ativo, created_at, updated_at FROM alunos WHERE id = $1`,
      [id],
    );
    if (!row) throw new NotFoundException('Aluno não encontrado');
    return row;
  }

  async createAluno(dto: CreateAlunoDto) {
    return this.db.queryOne(
      `INSERT INTO alunos (nome, telefone, endereco, bairro, data_nascimento, responsavel, telefone_responsavel, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, nome, telefone, endereco, bairro, data_nascimento, responsavel, telefone_responsavel, observacoes, ativo, created_at, updated_at`,
      [
        dto.nome,
        dto.telefone ?? null,
        dto.endereco ?? null,
        dto.bairro ?? null,
        dto.data_nascimento ?? null,
        dto.responsavel ?? null,
        dto.telefone_responsavel ?? null,
        dto.observacoes ?? null,
      ],
    );
  }

  async updateAluno(id: string, dto: UpdateAlunoDto) {
    const sets: string[] = [];
    const values: unknown[] = [];
    let i = 1;

    if (dto.nome !== undefined)                 { sets.push(`nome = $${i++}`);                 values.push(dto.nome) }
    if (dto.telefone !== undefined)             { sets.push(`telefone = $${i++}`);             values.push(dto.telefone) }
    if (dto.endereco !== undefined)             { sets.push(`endereco = $${i++}`);             values.push(dto.endereco) }
    if (dto.bairro !== undefined)               { sets.push(`bairro = $${i++}`);               values.push(dto.bairro) }
    if (dto.data_nascimento !== undefined)      { sets.push(`data_nascimento = $${i++}`);      values.push(dto.data_nascimento) }
    if (dto.responsavel !== undefined)          { sets.push(`responsavel = $${i++}`);          values.push(dto.responsavel) }
    if (dto.telefone_responsavel !== undefined) { sets.push(`telefone_responsavel = $${i++}`); values.push(dto.telefone_responsavel) }
    if (dto.observacoes !== undefined)          { sets.push(`observacoes = $${i++}`);          values.push(dto.observacoes) }
    if (dto.ativo !== undefined)                { sets.push(`ativo = $${i++}`);                values.push(dto.ativo) }

    if (sets.length === 0) throw new Error('Nenhum campo para atualizar');

    sets.push(`updated_at = NOW()`);
    values.push(id);
    const row = await this.db.queryOne(
      `UPDATE alunos SET ${sets.join(', ')} WHERE id = $${i} RETURNING id, nome, telefone, endereco, bairro, data_nascimento, responsavel, telefone_responsavel, observacoes, ativo, created_at, updated_at`,
      values,
    );
    if (!row) throw new NotFoundException('Aluno não encontrado');
    return row;
  }

  async removeAluno(id: string) {
    const row = await this.db.queryOne(
      `UPDATE alunos SET ativo = false, updated_at = NOW() WHERE id = $1 RETURNING id`,
      [id],
    );
    if (!row) throw new NotFoundException('Aluno não encontrado');
  }

  // ─── Vínculos Aluno-Atividade ─────────────────────────────────────────────────

  async findAlunosByAtividade(atividadeId: string) {
    return this.db.query(
      `SELECT a.id, a.nome, a.telefone, a.endereco, a.bairro, a.data_nascimento,
              a.responsavel, a.telefone_responsavel, a.observacoes, a.ativo,
              aa.id AS vinculo_id, aa.created_at AS vinculado_em
       FROM alunos_atividades aa
       JOIN alunos a ON a.id = aa.aluno_id
       WHERE aa.atividade_id = $1 AND aa.ativo = true AND a.ativo = true
       ORDER BY a.nome`,
      [atividadeId],
    );
  }

  async findAtividadesByAluno(alunoId: string) {
    return this.db.query(
      `SELECT e.*, aa.id AS vinculo_id, aa.created_at AS vinculado_em
       FROM alunos_atividades aa
       JOIN atividades e ON e.id = aa.atividade_id
       WHERE aa.aluno_id = $1 AND aa.ativo = true
       ORDER BY e.nome`,
      [alunoId],
    );
  }

  async vincularAlunoAtividade(dto: VincularAlunoAtividadeDto) {
    const existing = await this.db.queryOne(
      `SELECT id FROM alunos_atividades WHERE aluno_id = $1 AND atividade_id = $2`,
      [dto.aluno_id, dto.atividade_id],
    );
    if (existing) {
      await this.db.queryOne(
        `UPDATE alunos_atividades SET ativo = true, updated_at = NOW()
         WHERE aluno_id = $1 AND atividade_id = $2 RETURNING id`,
        [dto.aluno_id, dto.atividade_id],
      );
      return { message: 'Vínculo reativado' };
    }
    return this.db.queryOne(
      `INSERT INTO alunos_atividades (aluno_id, atividade_id) VALUES ($1, $2) RETURNING id, aluno_id, atividade_id, ativo, created_at, updated_at`,
      [dto.aluno_id, dto.atividade_id],
    );
  }

  async desvincularAlunoAtividade(alunoId: string, atividadeId: string) {
    const row = await this.db.queryOne(
      `UPDATE alunos_atividades SET ativo = false, updated_at = NOW()
       WHERE aluno_id = $1 AND atividade_id = $2
       RETURNING id`,
      [alunoId, atividadeId],
    );
    if (!row) throw new NotFoundException('Vínculo não encontrado');
  }

  // ─── Chamadas ─────────────────────────────────────────────────────────────────

  async findAllChamadas(atividadeId?: string, modulo?: string) {
    const conditions: string[] = [];
    const params: string[] = [];
    if (atividadeId) { params.push(atividadeId); conditions.push(`c.atividade_id = $${params.length}`); }
    if (modulo)      { params.push(modulo);      conditions.push(`e.modulo = $${params.length}`); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    return this.db.query(
      `SELECT c.*, e.nome AS atividade_nome, e.modulo,
              COUNT(cf.aluno_id)::int AS total_presentes
       FROM chamadas c
       JOIN atividades e ON e.id = c.atividade_id
       LEFT JOIN chamadas_frequencia cf ON cf.chamada_id = c.id AND cf.presente = true
       ${where}
       GROUP BY c.id, e.nome, e.modulo
       ORDER BY c.data_aula DESC, c.created_at DESC`,
      params,
    );
  }

  async findChamadaDetalhes(chamadaId: string) {
    const chamada = await this.db.queryOne(
      `SELECT c.*, e.nome AS atividade_nome, e.modulo
       FROM chamadas c
       JOIN atividades e ON e.id = c.atividade_id
       WHERE c.id = $1`,
      [chamadaId],
    );
    if (!chamada) throw new NotFoundException('Chamada não encontrada');

    const frequencias = await this.db.query(
      `SELECT cf.*, a.nome AS aluno_nome
       FROM chamadas_frequencia cf
       JOIN alunos a ON a.id = cf.aluno_id
       WHERE cf.chamada_id = $1
       ORDER BY a.nome`,
      [chamadaId],
    );

    return { ...chamada, frequencias };
  }

  async createChamada(dto: CreateChamadaDto) {
    const data = dto.data_aula ?? new Date().toISOString().split('T')[0];

    const chamada = await this.db.queryOne<{ id: string }>(
      `INSERT INTO chamadas (atividade_id, data_aula, observacoes)
       VALUES ($1, $2, $3)
       RETURNING id, atividade_id, data_aula, observacoes, created_at, updated_at`,
      [dto.atividade_id, data, dto.observacoes ?? null],
    );

    const alunosVinculados = await this.findAlunosByAtividade(dto.atividade_id);

    if (alunosVinculados.length > 0) {
      const values: unknown[] = [];
      const placeholders: string[] = [];
      let i = 1;

      for (const aluno of alunosVinculados as Array<{ id: string }>) {
        const presente = dto.alunos_presentes.includes(aluno.id);
        placeholders.push(`($${i++}, $${i++}, $${i++})`);
        values.push(chamada!['id'], aluno.id, presente);
      }

      await this.db.query(
        `INSERT INTO chamadas_frequencia (chamada_id, aluno_id, presente) VALUES ${placeholders.join(', ')}`,
        values,
      );
    }

    return this.findChamadaDetalhes(chamada!['id']);
  }

  async updateChamada(id: string, dto: UpdateChamadaDto) {
    const sets: string[] = [];
    const values: unknown[] = [];
    let i = 1;

    if (dto.data_aula !== undefined) { sets.push(`data_aula = $${i++}`); values.push(dto.data_aula); }
    if (dto.observacoes !== undefined) { sets.push(`observacoes = $${i++}`); values.push(dto.observacoes ?? null); }

    if (sets.length > 0) {
      sets.push(`updated_at = now()`);
      values.push(id);
      await this.db.query(
        `UPDATE chamadas SET ${sets.join(', ')} WHERE id = $${i}`,
        values,
      );
    }

    if (dto.alunos_presentes !== undefined) {
      const chamada = await this.db.queryOne<{ atividade_id: string }>(
        `SELECT atividade_id FROM chamadas WHERE id = $1`,
        [id],
      );

      await this.db.query(`DELETE FROM chamadas_frequencia WHERE chamada_id = $1`, [id]);

      const alunosVinculados = await this.findAlunosByAtividade(chamada!['atividade_id']);

      if (alunosVinculados.length > 0) {
        const freqValues: unknown[] = [];
        const placeholders: string[] = [];
        let j = 1;

        for (const aluno of alunosVinculados as Array<{ id: string }>) {
          const presente = dto.alunos_presentes.includes(aluno.id);
          placeholders.push(`($${j++}, $${j++}, $${j++})`);
          freqValues.push(id, aluno.id, presente);
        }

        await this.db.query(
          `INSERT INTO chamadas_frequencia (chamada_id, aluno_id, presente) VALUES ${placeholders.join(', ')}`,
          freqValues,
        );
      }
    }

    return this.findChamadaDetalhes(id);
  }

  // ─── Relatório de Frequência ─────────────────────────────────────────────────

  async relatorioFrequencia(atividadeId?: string, alunoId?: string, modulo?: string) {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let i = 1;

    if (atividadeId) { conditions.push(`c.atividade_id = $${i++}`); values.push(atividadeId); }
    if (alunoId)     { conditions.push(`cf.aluno_id = $${i++}`);    values.push(alunoId); }
    if (modulo)      { conditions.push(`e.modulo = $${i++}`);       values.push(modulo); }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    return this.db.query(
      `SELECT
         a.id AS aluno_id,
         a.nome AS aluno_nome,
         e.id AS atividade_id,
         e.nome AS atividade_nome,
         e.modulo,
         COUNT(cf.chamada_id)::int AS total_aulas,
         SUM(CASE WHEN cf.presente THEN 1 ELSE 0 END)::int AS total_presencas,
         ROUND(
           CASE WHEN COUNT(cf.chamada_id) > 0
             THEN (SUM(CASE WHEN cf.presente THEN 1 ELSE 0 END)::numeric / COUNT(cf.chamada_id)) * 100
             ELSE 0 END, 1
         ) AS percentual_frequencia
       FROM chamadas_frequencia cf
       JOIN alunos a ON a.id = cf.aluno_id
       JOIN chamadas c ON c.id = cf.chamada_id
       JOIN atividades e ON e.id = c.atividade_id
       ${where}
       GROUP BY a.id, a.nome, e.id, e.nome, e.modulo
       ORDER BY e.modulo, e.nome, percentual_frequencia DESC`,
      values,
    );
  }

  async buscarPessoasParaResponsavel(search?: string) {
    const where = search ? `WHERE nome ILIKE $1` : '';
    const params = search ? [`%${search}%`] : [];
    return this.db.query(
      `SELECT id, nome FROM pessoas_roupas ${where} ORDER BY nome LIMIT 30`,
      params,
    );
  }

  async frequenciaByAluno(alunoId: string) {
    return this.db.query(
      `SELECT
         c.id AS chamada_id,
         c.data_aula,
         e.nome AS atividade_nome,
         e.modulo,
         cf.presente,
         c.observacoes
       FROM chamadas_frequencia cf
       JOIN chamadas c ON c.id = cf.chamada_id
       JOIN atividades e ON e.id = c.atividade_id
       WHERE cf.aluno_id = $1
       ORDER BY c.data_aula DESC`,
      [alunoId],
    );
  }
}
