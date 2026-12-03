import {
  BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { InscreverDto, SalvarChamadaDto, SalvarOficinaDto } from './oficinas.dto';
import { encerrarInscricoes } from './inscricoes';

export type UsuarioLogado = { sub: string; modulos: string[] };

// Quem tem `social` gerencia todas as oficinas; o professor (só `oficinas`) vê apenas as suas.
const professorDe = (u: UsuarioLogado) => (u.modulos.includes('social') ? null : u.sub);

const CAMPOS_OFICINA = `o.id, o.nome, o.descricao, o.dias_horario, o.ativa, o.created_at,
  COALESCE((SELECT json_agg(json_build_object('id', u.id, 'nome', u.nome) ORDER BY u.nome)
            FROM ofi_oficinas_professores op JOIN sis_usuarios u ON u.id = op.usuario_id
            WHERE op.oficina_id = o.id), '[]') AS professores,
  (SELECT COUNT(*)::int FROM ofi_inscricoes i WHERE i.oficina_id = o.id AND i.data_fim IS NULL) AS total_inscritos`;

// Aluno da inscrição (criança ou adulto) com o contato do responsável, para o professor.
const CAMPOS_INSCRICAO = `i.id, i.crianca_id, i.pessoa_id,
  COALESCE(c.nome, p.nome) AS nome,
  CASE WHEN i.crianca_id IS NOT NULL THEN 'crianca' ELSE 'adulto' END AS tipo,
  to_char(COALESCE(c.data_nascimento, p.data_nascimento), 'YYYY-MM-DD') AS data_nascimento,
  to_char(i.data_inicio, 'YYYY-MM-DD') AS data_inicio,
  to_char(i.data_fim, 'YYYY-MM-DD') AS data_fim,
  COALESCE(rp.nome, c.responsavel_nome) AS responsavel_nome,
  CASE WHEN i.crianca_id IS NOT NULL THEN COALESCE(rp.telefone, c.responsavel_telefone) ELSE p.telefone END AS telefone,
  c.observacoes`;

const JOINS_INSCRICAO = `
  LEFT JOIN soc_criancas c ON c.id = i.crianca_id
  LEFT JOIN soc_pessoas p ON p.id = i.pessoa_id
  LEFT JOIN LATERAL (
    SELECT rp.nome, rp.telefone FROM soc_criancas_responsaveis r
    JOIN soc_pessoas rp ON rp.id = r.pessoa_id
    WHERE r.crianca_id = i.crianca_id
    ORDER BY rp.telefone IS NULL, rp.nome LIMIT 1
  ) rp ON TRUE`;

const vazio = (v?: string | null) => (v && v.trim() ? v.trim() : null);

@Injectable()
export class OficinasService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(usuario: UsuarioLogado) {
    return this.db.query(
      `SELECT ${CAMPOS_OFICINA}
       FROM ofi_oficinas o
       WHERE $1::uuid IS NULL
          OR EXISTS (SELECT 1 FROM ofi_oficinas_professores op WHERE op.oficina_id = o.id AND op.usuario_id = $1)
       ORDER BY o.ativa DESC, o.nome`,
      [professorDe(usuario)],
    );
  }

  async findOne(id: string, usuario: UsuarioLogado) {
    await this.garantirAcesso(id, usuario);
    return this.db.queryOne(`SELECT ${CAMPOS_OFICINA} FROM ofi_oficinas o WHERE o.id = $1`, [id]);
  }

  async create(dto: SalvarOficinaDto) {
    const id = await this.db.withTransaction(async (client) => {
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO ofi_oficinas (nome, descricao, dias_horario, ativa) VALUES ($1, $2, $3, $4) RETURNING id`,
        [dto.nome.trim(), vazio(dto.descricao), vazio(dto.dias_horario), dto.ativa ?? true],
      );
      await this.salvarProfessores(client, rows[0].id, dto.professor_ids ?? []);
      return rows[0].id;
    });
    return this.db.queryOne(`SELECT ${CAMPOS_OFICINA} FROM ofi_oficinas o WHERE o.id = $1`, [id]);
  }

  async update(id: string, dto: SalvarOficinaDto) {
    await this.db.withTransaction(async (client) => {
      const { rowCount } = await client.query(
        `UPDATE ofi_oficinas SET nome = $2, descricao = $3, dias_horario = $4, ativa = $5 WHERE id = $1`,
        [id, dto.nome.trim(), vazio(dto.descricao), vazio(dto.dias_horario), dto.ativa ?? true],
      );
      if (!rowCount) throw new NotFoundException('Oficina não encontrada');
      await this.salvarProfessores(client, id, dto.professor_ids ?? []);
    });
    return this.db.queryOne(`SELECT ${CAMPOS_OFICINA} FROM ofi_oficinas o WHERE o.id = $1`, [id]);
  }

  async remove(id: string) {
    const removida = await this.db.queryOne(`DELETE FROM ofi_oficinas WHERE id = $1 RETURNING id`, [id]);
    if (!removida) throw new NotFoundException('Oficina não encontrada');
  }

  async listProfessores() {
    return this.db.query(
      `SELECT u.id, u.nome FROM sis_usuarios u
       WHERE EXISTS (SELECT 1 FROM sis_usuarios_modulos m WHERE m.usuario_id = u.id AND m.modulo = 'oficinas')
       ORDER BY u.nome`,
    );
  }

  async listInscricoes(oficinaId: string, usuario: UsuarioLogado, incluirEncerradas: boolean) {
    await this.garantirAcesso(oficinaId, usuario);
    return this.db.query(
      `SELECT ${CAMPOS_INSCRICAO}
       FROM ofi_inscricoes i ${JOINS_INSCRICAO}
       WHERE i.oficina_id = $1 AND ($2 OR i.data_fim IS NULL)
       ORDER BY i.data_fim IS NOT NULL, COALESCE(c.nome, p.nome)`,
      [oficinaId, incluirEncerradas],
    );
  }

  async inscrever(oficinaId: string, dto: InscreverDto) {
    if (!!dto.crianca_id === !!dto.pessoa_id) {
      throw new BadRequestException('Informe a criança ou o adulto a inscrever');
    }
    const coluna = dto.crianca_id ? 'crianca_id' : 'pessoa_id';
    const alunoId = dto.crianca_id ?? dto.pessoa_id;
    const oficina = await this.db.queryOne(`SELECT id FROM ofi_oficinas WHERE id = $1`, [oficinaId]);
    if (!oficina) throw new NotFoundException('Oficina não encontrada');
    const ativa = await this.db.queryOne(
      `SELECT id FROM ofi_inscricoes WHERE oficina_id = $1 AND ${coluna} = $2 AND data_fim IS NULL`,
      [oficinaId, alunoId],
    );
    if (ativa) throw new ConflictException('Essa pessoa já está inscrita nesta oficina');
    return this.db.queryOne(
      `INSERT INTO ofi_inscricoes (oficina_id, ${coluna}) VALUES ($1, $2) RETURNING id`,
      [oficinaId, alunoId],
    );
  }

  async removerInscricao(inscricaoId: string) {
    const existe = await this.db.queryOne(`SELECT id FROM ofi_inscricoes WHERE id = $1`, [inscricaoId]);
    if (!existe) throw new NotFoundException('Inscrição não encontrada');
    await this.db.withTransaction((client) => encerrarInscricoes(client, [inscricaoId]));
  }

  // Inscritos na data (mesmo os que saíram depois) e a presença já registrada, se houver chamada.
  async getChamada(oficinaId: string, data: string, usuario: UsuarioLogado) {
    await this.garantirAcesso(oficinaId, usuario);
    const aula = await this.db.queryOne<{ id: string }>(
      `SELECT a.id, a.observacao, a.updated_at, u.nome AS usuario_nome
       FROM ofi_aulas a LEFT JOIN sis_usuarios u ON u.id = a.usuario_id
       WHERE a.oficina_id = $1 AND a.data = $2`,
      [oficinaId, data],
    );
    const alunos = await this.db.query(
      `SELECT ${CAMPOS_INSCRICAO}, pr.presente
       FROM ofi_inscricoes i ${JOINS_INSCRICAO}
       LEFT JOIN ofi_presencas pr ON pr.inscricao_id = i.id AND pr.aula_id = $3
       WHERE i.oficina_id = $1
         AND ((i.data_inicio <= $2 AND (i.data_fim IS NULL OR i.data_fim >= $2)) OR pr.aula_id IS NOT NULL)
       ORDER BY COALESCE(c.nome, p.nome)`,
      [oficinaId, data, aula?.id ?? null],
    );
    return { aula, alunos };
  }

  async salvarChamada(oficinaId: string, dto: SalvarChamadaDto, usuario: UsuarioLogado) {
    await this.garantirAcesso(oficinaId, usuario);
    if (dto.data > new Date().toISOString().slice(0, 10)) {
      throw new BadRequestException('Não é possível fazer chamada de uma data futura');
    }
    await this.db.withTransaction(async (client) => {
      const { rows } = await client.query<{ id: string }>(
        `INSERT INTO ofi_aulas (oficina_id, data, observacao, usuario_id) VALUES ($1, $2, $3, $4)
         ON CONFLICT (oficina_id, data)
         DO UPDATE SET observacao = EXCLUDED.observacao, usuario_id = EXCLUDED.usuario_id, updated_at = NOW()
         RETURNING id`,
        [oficinaId, dto.data, vazio(dto.observacao), usuario.sub],
      );
      const aulaId = rows[0].id;
      await client.query(`DELETE FROM ofi_presencas WHERE aula_id = $1`, [aulaId]);
      if (dto.presencas.length) {
        // O JOIN descarta inscrições de outra oficina enviadas por engano.
        await client.query(
          `INSERT INTO ofi_presencas (aula_id, inscricao_id, presente)
           SELECT $1, x.inscricao_id, x.presente
           FROM UNNEST($2::uuid[], $3::boolean[]) AS x(inscricao_id, presente)
           JOIN ofi_inscricoes i ON i.id = x.inscricao_id AND i.oficina_id = $4
           ON CONFLICT DO NOTHING`,
          [aulaId, dto.presencas.map((p) => p.inscricao_id), dto.presencas.map((p) => p.presente), oficinaId],
        );
      }
    });
    return this.getChamada(oficinaId, dto.data, usuario);
  }

  async removerChamada(oficinaId: string, data: string, usuario: UsuarioLogado) {
    await this.garantirAcesso(oficinaId, usuario);
    const removida = await this.db.queryOne(
      `DELETE FROM ofi_aulas WHERE oficina_id = $1 AND data = $2 RETURNING id`,
      [oficinaId, data],
    );
    if (!removida) throw new NotFoundException('Não há chamada nessa data');
  }

  async frequencia(oficinaId: string, inicio: string, fim: string, usuario: UsuarioLogado) {
    await this.garantirAcesso(oficinaId, usuario);
    const [aulas, inscricoes, presencas] = await Promise.all([
      this.db.query<{ data: string }>(
        `SELECT to_char(data, 'YYYY-MM-DD') AS data FROM ofi_aulas
         WHERE oficina_id = $1 AND data BETWEEN $2 AND $3 ORDER BY data`,
        [oficinaId, inicio, fim],
      ),
      this.db.query<{ id: string; data_inicio: string; data_fim: string | null }>(
        `SELECT ${CAMPOS_INSCRICAO}
         FROM ofi_inscricoes i ${JOINS_INSCRICAO}
         WHERE i.oficina_id = $1 AND i.data_inicio <= $3 AND (i.data_fim IS NULL OR i.data_fim >= $2)
         ORDER BY COALESCE(c.nome, p.nome)`,
        [oficinaId, inicio, fim],
      ),
      this.db.query<{ inscricao_id: string; data: string; presente: boolean }>(
        `SELECT pr.inscricao_id, to_char(a.data, 'YYYY-MM-DD') AS data, pr.presente
         FROM ofi_presencas pr JOIN ofi_aulas a ON a.id = pr.aula_id
         WHERE a.oficina_id = $1 AND a.data BETWEEN $2 AND $3`,
        [oficinaId, inicio, fim],
      ),
    ]);

    const porInscricao = new Map<string, Map<string, boolean>>();
    for (const p of presencas) {
      if (!porInscricao.has(p.inscricao_id)) porInscricao.set(p.inscricao_id, new Map());
      porInscricao.get(p.inscricao_id)!.set(p.data, p.presente);
    }

    const alunos = inscricoes.map((i) => {
      const registros = porInscricao.get(i.id) ?? new Map<string, boolean>();
      const aulasDoAluno = aulas.filter((a) => a.data >= i.data_inicio && (!i.data_fim || a.data <= i.data_fim));
      let presentes = 0;
      let faltas = 0;
      let faltasSeguidas = 0;
      for (const a of aulasDoAluno) {
        const presente = registros.get(a.data);
        if (presente === true) {
          presentes++;
          faltasSeguidas = 0;
        } else if (presente === false) {
          faltas++;
          faltasSeguidas++;
        }
      }
      const registradas = presentes + faltas;
      return {
        ...i,
        aulas: aulasDoAluno.length,
        presentes,
        faltas,
        faltas_seguidas: faltasSeguidas,
        percentual: registradas ? Math.round((presentes / registradas) * 100) : null,
      };
    });

    return { total_aulas: aulas.length, alunos };
  }

  // Oficinas ativas do usuário que têm aluno inscrito e ainda não tiveram chamada hoje.
  async semChamadaHoje(usuario: UsuarioLogado) {
    return this.db.query(
      `SELECT o.id, o.nome, o.dias_horario
       FROM ofi_oficinas o
       WHERE o.ativa
         AND ($1::uuid IS NULL
              OR EXISTS (SELECT 1 FROM ofi_oficinas_professores op WHERE op.oficina_id = o.id AND op.usuario_id = $1))
         AND EXISTS (SELECT 1 FROM ofi_inscricoes i WHERE i.oficina_id = o.id AND i.data_fim IS NULL)
         AND NOT EXISTS (SELECT 1 FROM ofi_aulas a WHERE a.oficina_id = o.id AND a.data = CURRENT_DATE)
       ORDER BY o.nome`,
      [professorDe(usuario)],
    );
  }

  private async garantirAcesso(oficinaId: string, usuario: UsuarioLogado) {
    const professorId = professorDe(usuario);
    const oficina = await this.db.queryOne<{ permitido: boolean }>(
      `SELECT ($2::uuid IS NULL OR EXISTS (
                SELECT 1 FROM ofi_oficinas_professores op WHERE op.oficina_id = o.id AND op.usuario_id = $2
              )) AS permitido
       FROM ofi_oficinas o WHERE o.id = $1`,
      [oficinaId, professorId],
    );
    if (!oficina) throw new NotFoundException('Oficina não encontrada');
    if (!oficina.permitido) throw new ForbiddenException('Você não é professor desta oficina');
  }

  private async salvarProfessores(client: PoolClient, oficinaId: string, usuarioIds: string[]) {
    await client.query(`DELETE FROM ofi_oficinas_professores WHERE oficina_id = $1`, [oficinaId]);
    if (usuarioIds.length) {
      await client.query(
        `INSERT INTO ofi_oficinas_professores (oficina_id, usuario_id)
         SELECT $1, UNNEST($2::uuid[]) ON CONFLICT DO NOTHING`,
        [oficinaId, usuarioIds],
      );
    }
  }
}
