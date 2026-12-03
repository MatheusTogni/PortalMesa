import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { AjusteDto, RegistrarLancamentoDto, SalvarEventoDto, SalvarProdutoDto } from './eventos.dto';

export type UsuarioLogado = { sub: string; modulos: string[] };

type Evento = { id: string; nome: string; data: string; aberto: boolean; total: number };

const isAdmin = (u: UsuarioLogado) => u.modulos.includes('admin');

const CAMPOS_EVENTO = `e.id, e.nome, to_char(e.data, 'YYYY-MM-DD') AS data, e.aberto, e.created_at,
  COALESCE((SELECT SUM(l.quantidade * l.valor_unitario) FROM eve_lancamentos l WHERE l.evento_id = e.id), 0)::float AS total`;

const CAMPOS_PRODUTO = `id, nome, valor::float AS valor, tipo, ativo`;

@Injectable()
export class EventosService {
  constructor(private readonly db: DatabaseService) {}

  // ---------- produtos ----------

  listProdutos() {
    return this.db.query(`SELECT ${CAMPOS_PRODUTO} FROM eve_produtos ORDER BY ativo DESC, tipo, nome`);
  }

  createProduto(dto: SalvarProdutoDto) {
    return this.db.queryOne(
      `INSERT INTO eve_produtos (nome, valor, tipo, ativo) VALUES ($1, $2, $3, $4) RETURNING ${CAMPOS_PRODUTO}`,
      [dto.nome.trim(), dto.valor, dto.tipo, dto.ativo ?? true],
    );
  }

  async updateProduto(id: string, dto: SalvarProdutoDto) {
    const produto = await this.db.queryOne(
      `UPDATE eve_produtos SET nome = $2, valor = $3, tipo = $4, ativo = $5 WHERE id = $1 RETURNING ${CAMPOS_PRODUTO}`,
      [id, dto.nome.trim(), dto.valor, dto.tipo, dto.ativo ?? true],
    );
    if (!produto) throw new NotFoundException('Produto não encontrado');
    return produto;
  }

  async removeProduto(id: string) {
    const vendido = await this.db.queryOne(`SELECT 1 FROM eve_lancamentos WHERE produto_id = $1 LIMIT 1`, [id]);
    if (vendido) {
      throw new ConflictException('Este produto já foi vendido em algum evento. Desative-o em vez de excluir.');
    }
    await this.db.query(`DELETE FROM eve_produtos WHERE id = $1`, [id]);
  }

  // ---------- eventos ----------

  findAll() {
    return this.db.query(`SELECT ${CAMPOS_EVENTO} FROM eve_eventos e ORDER BY e.aberto DESC, e.data DESC, e.nome`);
  }

  abertos() {
    return this.db.query(`SELECT ${CAMPOS_EVENTO} FROM eve_eventos e WHERE e.aberto ORDER BY e.data DESC, e.nome`);
  }

  findOne(id: string, usuario: UsuarioLogado) {
    return this.garantirAcesso(id, usuario);
  }

  async create(dto: SalvarEventoDto) {
    const novo = await this.db.queryOne<{ id: string }>(
      `INSERT INTO eve_eventos (nome, data, aberto) VALUES ($1, $2, $3) RETURNING id`,
      [dto.nome.trim(), dto.data, dto.aberto ?? false],
    );
    return this.buscar(novo!.id);
  }

  async update(id: string, dto: SalvarEventoDto) {
    const evento = await this.db.queryOne(
      `UPDATE eve_eventos SET nome = $2, data = $3, aberto = $4 WHERE id = $1 RETURNING id`,
      [id, dto.nome.trim(), dto.data, dto.aberto ?? false],
    );
    if (!evento) throw new NotFoundException('Evento não encontrado');
    return this.buscar(id);
  }

  async situacao(id: string, aberto: boolean) {
    const evento = await this.db.queryOne(`UPDATE eve_eventos SET aberto = $2 WHERE id = $1 RETURNING id`, [id, aberto]);
    if (!evento) throw new NotFoundException('Evento não encontrado');
    return this.buscar(id);
  }

  async remove(id: string) {
    await this.db.query(`DELETE FROM eve_eventos WHERE id = $1`, [id]);
  }

  // ---------- venda ----------

  async cardapio(id: string, usuario: UsuarioLogado) {
    await this.garantirAcesso(id, usuario);
    return this.db.query(`SELECT ${CAMPOS_PRODUTO} FROM eve_produtos WHERE ativo ORDER BY tipo, nome`);
  }

  async resumo(id: string, usuario: UsuarioLogado) {
    await this.garantirAcesso(id, usuario);
    const itens = await this.db.query<{ total: number }>(
      `SELECT p.id AS produto_id, p.nome, p.tipo,
              SUM(l.quantidade)::int AS quantidade,
              SUM(l.quantidade * l.valor_unitario)::float AS total
       FROM eve_lancamentos l
       JOIN eve_produtos p ON p.id = l.produto_id
       WHERE l.evento_id = $1
       GROUP BY p.id, p.nome, p.tipo
       HAVING SUM(l.quantidade) <> 0
       ORDER BY p.tipo, p.nome`,
      [id],
    );
    return { itens, total: itens.reduce((s, i) => s + i.total, 0) };
  }

  async registrar(id: string, dto: RegistrarLancamentoDto, usuario: UsuarioLogado) {
    const ids = dto.itens.map((i) => i.produto_id);
    if (new Set(ids).size !== ids.length) throw new BadRequestException('Produto repetido no registro');

    await this.db.withTransaction(async (client) => {
      // FOR SHARE: o admin não consegue fechar o evento no meio do registro.
      const { rows: eventos } = await client.query(`SELECT aberto FROM eve_eventos WHERE id = $1 FOR SHARE`, [id]);
      if (!eventos[0]) throw new NotFoundException('Evento não encontrado');
      if (!eventos[0].aberto) throw new BadRequestException('Este evento foi fechado. Nada foi registrado.');

      const { rows: produtos } = await client.query<{ id: string; valor: string }>(
        `SELECT id, valor FROM eve_produtos WHERE id = ANY($1::uuid[]) AND ativo`,
        [ids],
      );
      if (produtos.length !== ids.length) {
        throw new BadRequestException('Algum produto foi desativado. Atualize a tela e tente de novo.');
      }
      const valor = new Map(produtos.map((p) => [p.id, p.valor]));

      for (const item of dto.itens) {
        await client.query(
          `INSERT INTO eve_lancamentos (evento_id, produto_id, quantidade, valor_unitario, usuario_id)
           VALUES ($1, $2, $3, $4, $5)`,
          [id, item.produto_id, item.quantidade, valor.get(item.produto_id), usuario.sub],
        );
      }
    });
  }

  // Ajuste do admin vale em evento aberto ou fechado. A retirada usa o preço médio já lançado,
  // para o total do produto cair na mesma proporção da quantidade (e zerar junto com ela).
  async ajustar(id: string, dto: AjusteDto, usuario: UsuarioLogado) {
    await this.db.withTransaction(async (client) => {
      const { rows: eventos } = await client.query(`SELECT 1 FROM eve_eventos WHERE id = $1 FOR UPDATE`, [id]);
      if (!eventos[0]) throw new NotFoundException('Evento não encontrado');

      const { rows } = await client.query<{ quantidade: number; total: string; valor: string }>(
        `SELECT COALESCE(SUM(l.quantidade), 0)::int AS quantidade,
                COALESCE(SUM(l.quantidade * l.valor_unitario), 0) AS total,
                p.valor
         FROM eve_produtos p
         LEFT JOIN eve_lancamentos l ON l.produto_id = p.id AND l.evento_id = $1
         WHERE p.id = $2
         GROUP BY p.valor`,
        [id, dto.produto_id],
      );
      if (!rows[0]) throw new NotFoundException('Produto não encontrado');
      const atual = rows[0];
      if (atual.quantidade + dto.quantidade < 0) {
        throw new BadRequestException('A quantidade do produto não pode ficar negativa.');
      }

      const valorUnitario = dto.quantidade < 0
        ? Number(atual.total) / atual.quantidade
        : Number(atual.valor);

      await client.query(
        `INSERT INTO eve_lancamentos (evento_id, produto_id, quantidade, valor_unitario, usuario_id)
         VALUES ($1, $2, $3, ROUND($4::numeric, 2), $5)`,
        [id, dto.produto_id, dto.quantidade, valorUnitario, usuario.sub],
      );
    });
    return this.resumo(id, usuario);
  }

  // ---------- auxiliares ----------

  private async buscar(id: string) {
    const evento = await this.db.queryOne<Evento>(`SELECT ${CAMPOS_EVENTO} FROM eve_eventos e WHERE e.id = $1`, [id]);
    if (!evento) throw new NotFoundException('Evento não encontrado');
    return evento;
  }

  // O vendedor só enxerga evento aberto; o admin enxerga qualquer um.
  private async garantirAcesso(id: string, usuario: UsuarioLogado) {
    const evento = await this.buscar(id);
    if (!isAdmin(usuario) && !evento.aberto) throw new BadRequestException('Este evento está fechado.');
    return evento;
  }
}
