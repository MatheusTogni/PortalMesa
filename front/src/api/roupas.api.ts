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
  saida_roupas: number
  saida_calcados: number
  saida_acessorios: number
}

export type CreateMovimentacaoData = {
  pessoa_id: string
  qtd_roupas: number
  qtd_calcados: number
  qtd_acessorios: number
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

  update: (id: string, data: Partial<Omit<CreateMovimentacaoData, 'pessoa_id'>>) =>
    api.patch<Movimentacao>(`/roupas/${id}`, data),

  remove: (id: string) =>
    api.delete(`/roupas/${id}`),
}
