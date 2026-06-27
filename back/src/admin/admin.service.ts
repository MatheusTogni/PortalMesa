import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(private readonly db: DatabaseService) {}

  async getResumoGeral() {
    const [
      roupas,
      familias,
      esportes,
      artes,
      usuarios,
    ] = await Promise.all([
      this.getResumoRoupas(),
      this.getResumoFamilias(),
      this.getResumoEsportes(),
      this.getResumoArtes(),
      this.getUsuarios(),
    ]);

    return { roupas, familias, esportes, artes, usuarios };
  }

  async getResumoRoupas() {
    const stats = await this.db.queryOne<any>(`
      SELECT
        (SELECT COUNT(*)::int FROM pessoas_roupas) AS total_pessoas,
        (SELECT COUNT(*)::int FROM movimentacoes_roupas) AS total_movimentacoes,
        (SELECT COUNT(*)::int FROM movimentacoes_roupas WHERE tipo = 'saida') AS total_doacoes,
        (SELECT COALESCE(SUM(qtd_roupas + qtd_calcados + qtd_acessorios), 0)::int FROM movimentacoes_roupas WHERE tipo = 'saida') AS total_pecas_doadas,
        (SELECT COUNT(*)::int FROM movimentacoes_roupas WHERE created_at >= NOW() - INTERVAL '30 days') AS movimentacoes_ultimo_mes
    `);
    return stats;
  }

  async getResumoFamilias() {
    const stats = await this.db.queryOne<any>(`
      SELECT
        (SELECT COUNT(*)::int FROM familias) AS total_familias,
        (SELECT COUNT(*)::int FROM pessoas_roupas WHERE familia_id IS NOT NULL) AS pessoas_vinculadas,
        (SELECT COUNT(*)::int FROM alunos WHERE familia_id IS NOT NULL AND ativo = true) AS alunos_vinculados,
        (SELECT COUNT(*)::int FROM familias WHERE created_at >= NOW() - INTERVAL '30 days') AS familias_ultimo_mes
    `);
    return stats;
  }

  async getResumoEsportes() {
    return this.getResumoAtividades('esportes');
  }

  async getResumoArtes() {
    return this.getResumoAtividades('artes');
  }

  private async getResumoAtividades(modulo: string) {
    const stats = await this.db.queryOne<any>(`
      SELECT
        (SELECT COUNT(*)::int FROM atividades WHERE modulo = $1 AND ativo = true) AS total_atividades,
        (SELECT COUNT(DISTINCT aa.aluno_id)::int
           FROM alunos_atividades aa
           JOIN atividades a ON a.id = aa.atividade_id
           WHERE a.modulo = $1 AND aa.ativo = true) AS total_alunos,
        (SELECT COUNT(*)::int
           FROM chamadas c
           JOIN atividades a ON a.id = c.atividade_id
           WHERE a.modulo = $1) AS total_chamadas,
        (SELECT COUNT(*)::int
           FROM chamadas c
           JOIN atividades a ON a.id = c.atividade_id
           WHERE a.modulo = $1 AND c.created_at >= NOW() - INTERVAL '30 days') AS chamadas_ultimo_mes,
        (SELECT ROUND(
           CASE WHEN COUNT(*) > 0 THEN (SUM(CASE WHEN cf.presente THEN 1 ELSE 0 END)::numeric / COUNT(*)) * 100 ELSE 0 END, 1
         )
           FROM chamadas_frequencia cf
           JOIN chamadas c ON c.id = cf.chamada_id
           JOIN atividades a ON a.id = c.atividade_id
           WHERE a.modulo = $1) AS media_frequencia
    `, [modulo]);
    return stats;
  }

  async getUsuarios() {
    return this.db.query<any>(`
      SELECT id, nome, login, modulo, created_at
      FROM usuarios
      ORDER BY nome
    `);
  }

  async createUsuario(dto: { nome: string; login: string; senha: string; modulo: string }) {
    const existing = await this.db.queryOne(`SELECT id FROM usuarios WHERE login = $1`, [dto.login]);
    if (existing) throw new ConflictException('Login já está em uso');

    const senha_hash = await bcrypt.hash(dto.senha, 10);
    return this.db.queryOne(
      `INSERT INTO usuarios (nome, login, senha_hash, modulo)
       VALUES ($1, $2, $3, $4)
       RETURNING id, nome, login, modulo, created_at`,
      [dto.nome, dto.login, senha_hash, dto.modulo],
    );
  }

  async updateUsuario(id: string, dto: { nome?: string; login?: string; modulo?: string }) {
    const user = await this.db.queryOne(`SELECT id FROM usuarios WHERE id = $1`, [id]);
    if (!user) throw new NotFoundException('Usuário não encontrado');

    if (dto.login) {
      const existing = await this.db.queryOne(
        `SELECT id FROM usuarios WHERE login = $1 AND id != $2`,
        [dto.login, id],
      );
      if (existing) throw new ConflictException('Login já está em uso');
    }

    return this.db.queryOne(
      `UPDATE usuarios
       SET nome   = COALESCE($2, nome),
           login  = COALESCE($3, login),
           modulo = COALESCE($4, modulo)
       WHERE id = $1
       RETURNING id, nome, login, modulo, created_at`,
      [id, dto.nome ?? null, dto.login ?? null, dto.modulo ?? null],
    );
  }

  async updateSenha(id: string, novaSenha: string) {
    const user = await this.db.queryOne(`SELECT id FROM usuarios WHERE id = $1`, [id]);
    if (!user) throw new NotFoundException('Usuário não encontrado');

    const senha_hash = await bcrypt.hash(novaSenha, 10);
    await this.db.query(`UPDATE usuarios SET senha_hash = $2 WHERE id = $1`, [id, senha_hash]);
  }

  async removeUsuario(id: string) {
    const user = await this.db.queryOne(`SELECT id FROM usuarios WHERE id = $1`, [id]);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    await this.db.query(`DELETE FROM usuarios WHERE id = $1`, [id]);
  }

  async getAtividadesRecentes() {
    const roupas = await this.db.query<any>(`
      SELECT
        mr.id,
        p.nome AS pessoa_nome,
        mr.tipo,
        (mr.qtd_roupas + mr.qtd_calcados + mr.qtd_acessorios) AS total_pecas,
        mr.data_movimentacao AS data,
        'roupas' AS modulo
      FROM movimentacoes_roupas mr
      JOIN pessoas_roupas p ON p.id = mr.pessoa_id
      ORDER BY mr.created_at DESC
      LIMIT 5
    `);

    const chamadas = await this.db.query<any>(`
      SELECT
        c.id,
        e.nome AS atividade_nome,
        e.modulo,
        c.data_aula AS data,
        COUNT(cf.aluno_id)::int AS total_presentes
      FROM chamadas c
      JOIN atividades e ON e.id = c.atividade_id
      LEFT JOIN chamadas_frequencia cf ON cf.chamada_id = c.id AND cf.presente = true
      GROUP BY c.id, e.nome, e.modulo
      ORDER BY c.created_at DESC
      LIMIT 5
    `);

    const familias = await this.db.query<any>(`
      SELECT id, nome, created_at AS data, 'familias' AS modulo
      FROM familias
      ORDER BY created_at DESC
      LIMIT 5
    `);

    return { roupas, chamadas, familias };
  }
}
