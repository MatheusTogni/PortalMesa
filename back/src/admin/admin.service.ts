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
      usuarios,
    ] = await Promise.all([
      this.getResumoRoupas(),
      this.getResumoFamilias(),
      this.getUsuarios(),
    ]);

    return { roupas, familias, usuarios };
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
        (SELECT COUNT(*)::int FROM pessoas_acompanhamento WHERE familia_id IS NOT NULL) AS membros_vinculados,
        (SELECT COUNT(*)::int FROM familias WHERE created_at >= NOW() - INTERVAL '30 days') AS familias_ultimo_mes
    `);
    return stats;
  }

  async getUsuarios() {
    return this.db.query<any>(`
      SELECT u.id, u.nome, u.login, u.created_at,
             COALESCE(array_agg(um.modulo) FILTER (WHERE um.modulo IS NOT NULL), '{}') AS modulos
      FROM usuarios u
      LEFT JOIN usuarios_modulos um ON um.usuario_id = u.id
      GROUP BY u.id
      ORDER BY u.nome
    `);
  }

  async createUsuario(dto: { nome: string; login: string; senha: string; modulos: string[] }) {
    const existing = await this.db.queryOne(`SELECT id FROM usuarios WHERE login = $1`, [dto.login]);
    if (existing) throw new ConflictException('Login já está em uso');

    const senha_hash = await bcrypt.hash(dto.senha, 10);

    return this.db.withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO usuarios (nome, login, senha_hash)
         VALUES ($1, $2, $3)
         RETURNING id, nome, login, created_at`,
        [dto.nome, dto.login, senha_hash],
      );
      const usuario = rows[0];

      for (const modulo of dto.modulos) {
        await client.query(
          `INSERT INTO usuarios_modulos (usuario_id, modulo) VALUES ($1, $2)`,
          [usuario.id, modulo],
        );
      }

      return { ...usuario, modulos: dto.modulos };
    });
  }

  async updateUsuario(id: string, dto: { nome?: string; login?: string; modulos?: string[] }) {
    const user = await this.db.queryOne(`SELECT id FROM usuarios WHERE id = $1`, [id]);
    if (!user) throw new NotFoundException('Usuário não encontrado');

    if (dto.login) {
      const existing = await this.db.queryOne(
        `SELECT id FROM usuarios WHERE login = $1 AND id != $2`,
        [dto.login, id],
      );
      if (existing) throw new ConflictException('Login já está em uso');
    }

    return this.db.withTransaction(async (client) => {
      const { rows } = await client.query(
        `UPDATE usuarios
         SET nome  = COALESCE($2, nome),
             login = COALESCE($3, login)
         WHERE id = $1
         RETURNING id, nome, login, created_at`,
        [id, dto.nome ?? null, dto.login ?? null],
      );
      const usuario = rows[0];

      if (dto.modulos) {
        await client.query(`DELETE FROM usuarios_modulos WHERE usuario_id = $1`, [id]);
        for (const modulo of dto.modulos) {
          await client.query(
            `INSERT INTO usuarios_modulos (usuario_id, modulo) VALUES ($1, $2)`,
            [id, modulo],
          );
        }
      }

      const modulosAtuais = dto.modulos ?? (
        await client.query(`SELECT modulo FROM usuarios_modulos WHERE usuario_id = $1`, [id])
      ).rows.map((r: any) => r.modulo);

      return { ...usuario, modulos: modulosAtuais };
    });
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

    const familias = await this.db.query<any>(`
      SELECT id, nome, created_at AS data, 'familias' AS modulo
      FROM familias
      ORDER BY created_at DESC
      LIMIT 5
    `);

    return { roupas, familias };
  }
}
