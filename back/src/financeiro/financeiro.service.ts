import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import {
  CreateFinanceiroCategoriaDto,
  UpdateFinanceiroCategoriaDto,
  CreateFinanceiroLancamentoDto,
  UpdateFinanceiroLancamentoDto,
} from './financeiro.dto';

const CAMPOS_LANCAMENTO = `l.id, l.categoria_id, c.nome AS categoria_nome, l.tipo, l.descricao, l.valor,
                            l.data, l.observacoes, l.created_at, l.updated_at,
                            EXISTS (SELECT 1 FROM rou_movimentacoes m WHERE m.fin_lancamento_id = l.id) AS gerado_por_venda`;

@Injectable()
export class FinanceiroService {
  constructor(private readonly db: DatabaseService) {}

  async findAllCategorias() {
    return this.db.query(
      `SELECT id, nome, created_at FROM fin_categorias ORDER BY nome`,
    );
  }

  async createCategoria(dto: CreateFinanceiroCategoriaDto) {
    const existente = await this.db.queryOne(
      `SELECT id FROM fin_categorias WHERE LOWER(nome) = LOWER($1)`,
      [dto.nome],
    );
    if (existente) throw new ConflictException('Já existe uma categoria com esse nome');
    return this.db.queryOne(
      `INSERT INTO fin_categorias (nome) VALUES ($1)
       RETURNING id, nome, created_at`,
      [dto.nome],
    );
  }

  async updateCategoria(id: string, dto: UpdateFinanceiroCategoriaDto) {
    const categoria = await this.db.queryOne(
      `SELECT id FROM fin_categorias WHERE id = $1`,
      [id],
    );
    if (!categoria) throw new NotFoundException('Categoria não encontrada');

    if (dto.nome) {
      const existente = await this.db.queryOne(
        `SELECT id FROM fin_categorias WHERE LOWER(nome) = LOWER($1) AND id <> $2`,
        [dto.nome, id],
      );
      if (existente) throw new ConflictException('Já existe uma categoria com esse nome');
    }

    return this.db.queryOne(
      `UPDATE fin_categorias SET nome = COALESCE($2, nome) WHERE id = $1
       RETURNING id, nome, created_at`,
      [id, dto.nome ?? null],
    );
  }

  async removeCategoria(id: string) {
    const categoria = await this.db.queryOne(
      `SELECT id FROM fin_categorias WHERE id = $1`,
      [id],
    );
    if (!categoria) throw new NotFoundException('Categoria não encontrada');

    const emUso = await this.db.queryOne(
      `SELECT id FROM fin_lancamentos WHERE categoria_id = $1 LIMIT 1`,
      [id],
    );
    if (emUso) throw new ConflictException('Categoria possui lançamentos vinculados e não pode ser apagada');

    await this.db.query(`DELETE FROM fin_categorias WHERE id = $1`, [id]);
  }

  async findAllLancamentos(dataInicio?: string, dataFim?: string) {
    const condicoes: string[] = [];
    const params: any[] = [];

    if (dataInicio) {
      params.push(dataInicio);
      condicoes.push(`l.data >= $${params.length}`);
    }
    if (dataFim) {
      params.push(dataFim);
      condicoes.push(`l.data <= $${params.length}`);
    }

    const where = condicoes.length > 0 ? `WHERE ${condicoes.join(' AND ')}` : '';

    return this.db.query(
      `SELECT ${CAMPOS_LANCAMENTO}
       FROM fin_lancamentos l
       JOIN fin_categorias c ON c.id = l.categoria_id
       ${where}
       ORDER BY l.data DESC, l.created_at DESC`,
      params,
    );
  }

  async findOneLancamento(id: string) {
    const lancamento = await this.db.queryOne(
      `SELECT ${CAMPOS_LANCAMENTO}
       FROM fin_lancamentos l
       JOIN fin_categorias c ON c.id = l.categoria_id
       WHERE l.id = $1`,
      [id],
    );
    if (!lancamento) throw new NotFoundException('Lançamento não encontrado');
    return lancamento;
  }

  private async assertCategoriaExiste(categoriaId: string) {
    const categoria = await this.db.queryOne(
      `SELECT id FROM fin_categorias WHERE id = $1`,
      [categoriaId],
    );
    if (!categoria) throw new NotFoundException('Categoria não encontrada');
  }

  async createLancamento(dto: CreateFinanceiroLancamentoDto) {
    await this.assertCategoriaExiste(dto.categoria_id);

    const criado = await this.db.queryOne<{ id: string }>(
      `INSERT INTO fin_lancamentos (categoria_id, tipo, descricao, valor, data, observacoes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [dto.categoria_id, dto.tipo, dto.descricao, dto.valor, dto.data, dto.observacoes ?? null],
    );
    return this.findOneLancamento(criado!.id);
  }

  private async assertNaoGeradoPorVenda(id: string) {
    const lancamento = await this.findOneLancamento(id);
    if (lancamento.gerado_por_venda) {
      throw new ConflictException('Lançamento gerado por venda de roupas: altere ou exclua pela movimentação');
    }
  }

  async updateLancamento(id: string, dto: UpdateFinanceiroLancamentoDto) {
    await this.assertNaoGeradoPorVenda(id);
    if (dto.categoria_id) await this.assertCategoriaExiste(dto.categoria_id);

    await this.db.query(
      `UPDATE fin_lancamentos
       SET categoria_id = COALESCE($2, categoria_id),
           tipo          = COALESCE($3, tipo),
           descricao     = COALESCE($4, descricao),
           valor         = COALESCE($5, valor),
           data          = COALESCE($6, data),
           observacoes   = COALESCE($7, observacoes),
           updated_at    = NOW()
       WHERE id = $1`,
      [
        id,
        dto.categoria_id ?? null,
        dto.tipo ?? null,
        dto.descricao ?? null,
        dto.valor ?? null,
        dto.data ?? null,
        dto.observacoes ?? null,
      ],
    );
    return this.findOneLancamento(id);
  }

  async removeLancamento(id: string) {
    await this.assertNaoGeradoPorVenda(id);
    await this.db.query(`DELETE FROM fin_lancamentos WHERE id = $1`, [id]);
  }
}
