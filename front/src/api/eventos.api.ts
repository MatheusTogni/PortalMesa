import { api } from '.'

export type TipoProduto = 'comida' | 'bebida'

export interface Produto {
  id: string
  nome: string
  valor: number
  tipo: TipoProduto
  ativo: boolean
}

export interface Evento {
  id: string
  nome: string
  data: string
  aberto: boolean
  total: number
  created_at: string
}

export interface ItemResumo {
  produto_id: string
  nome: string
  tipo: TipoProduto
  quantidade: number
  total: number
}

export interface Resumo {
  itens: ItemResumo[]
  total: number
}

export type SalvarProdutoData = Omit<Produto, 'id'>
export type SalvarEventoData = { nome: string; data: string; aberto: boolean }

export const eventosApi = {
  abertos: () => api.get<Evento[]>('/eventos/abertos'),
  get: (id: string) => api.get<Evento>(`/eventos/${id}`),
  cardapio: (id: string) => api.get<Produto[]>(`/eventos/${id}/cardapio`),
  resumo: (id: string) => api.get<Resumo>(`/eventos/${id}/resumo`),
  registrar: (id: string, itens: { produto_id: string; quantidade: number }[]) =>
    api.post(`/eventos/${id}/lancamentos`, { itens }),

  // admin
  list: () => api.get<Evento[]>('/eventos'),
  create: (data: SalvarEventoData) => api.post<Evento>('/eventos', data),
  update: (id: string, data: SalvarEventoData) => api.put<Evento>(`/eventos/${id}`, data),
  situacao: (id: string, aberto: boolean) => api.patch<Evento>(`/eventos/${id}/situacao`, { aberto }),
  remove: (id: string) => api.delete(`/eventos/${id}`),
  ajustar: (id: string, produto_id: string, quantidade: number) =>
    api.post<Resumo>(`/eventos/${id}/ajustes`, { produto_id, quantidade }),

  listProdutos: () => api.get<Produto[]>('/eventos/produtos'),
  createProduto: (data: SalvarProdutoData) => api.post<Produto>('/eventos/produtos', data),
  updateProduto: (id: string, data: SalvarProdutoData) => api.put<Produto>(`/eventos/produtos/${id}`, data),
  removeProduto: (id: string) => api.delete(`/eventos/produtos/${id}`),
}
