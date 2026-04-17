import { api } from '.'

export interface Movimentacao {
  id: string
  pessoa_id: string
  pessoa_nome?: string
  tipo: 'entrada' | 'saida'
  qtd_roupas: number
  qtd_calcados: number
  qtd_acessorios: number
  data_movimentacao: string
  observacoes?: string
  created_at: string
}

export interface TotalPessoa {
  entrada_roupas: number
  entrada_calcados: number
  entrada_acessorios: number
  saida_roupas: number
  saida_calcados: number
  saida_acessorios: number
}

export type CreateMovimentacaoData = Omit<Movimentacao, 'id' | 'created_at' | 'pessoa_nome'> & {
  data_movimentacao?: string
  observacoes?: string
}

export const roupasApi = {
  list: () =>
    api.get<Movimentacao[]>('/roupas'),

  listByPessoa: (pessoaId: string) =>
    api.get<Movimentacao[]>(`/roupas/pessoa/${pessoaId}`),

  totalByPessoa: (pessoaId: string) =>
    api.get<TotalPessoa>(`/roupas/pessoa/${pessoaId}/total`),

  create: (data: CreateMovimentacaoData) =>
    api.post<Movimentacao>('/roupas', data),

  remove: (id: string) =>
    api.delete(`/roupas/${id}`),
}
