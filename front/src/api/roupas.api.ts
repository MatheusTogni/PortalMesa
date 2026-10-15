import { api } from '.'

export type TipoMovimentacao = 'doacao' | 'venda'

export interface Movimentacao {
  id: string
  pessoa_id: string
  pessoa_nome?: string
  tipo: TipoMovimentacao
  qtd_roupas: number
  qtd_calcados: number
  qtd_acessorios: number
  valor: string | null
  data_movimentacao: string
  observacoes?: string
  created_at: string
}

export interface TotalPessoa {
  doado_roupas: number
  doado_calcados: number
  doado_acessorios: number
}

export type CreateMovimentacaoData = {
  pessoa_id: string
  tipo: TipoMovimentacao
  qtd_roupas: number
  qtd_calcados: number
  qtd_acessorios: number
  valor?: number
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
