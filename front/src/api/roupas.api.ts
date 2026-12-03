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
  credito_usado: string | null
  data_movimentacao: string
  observacoes?: string
  created_at: string
}

export interface TotalPessoa {
  total_roupas: number
  total_calcados: number
  total_acessorios: number
}

export interface Elegibilidade {
  pode: boolean
  motivos: string[]
  pendencias: string[]
  primeira_venda: boolean
  credito: number | null
  ultima_retirada: { tipo: TipoMovimentacao; data: string } | null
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

  resumoMes: () =>
    api.get<{ vendas: number; doacoes: number }>('/roupas/resumo-mes'),

  listByPessoa: (pessoaId: string) =>
    api.get<Movimentacao[]>(`/roupas/pessoa/${pessoaId}`),

  totalByPessoa: (pessoaId: string) =>
    api.get<TotalPessoa>(`/roupas/pessoa/${pessoaId}/total`),

  elegibilidade: (pessoaId: string, params: { data?: string; ignorar?: string; tipo?: TipoMovimentacao } = {}) =>
    api.get<Elegibilidade>(`/roupas/pessoa/${pessoaId}/elegibilidade`, { params }),

  create: (data: CreateMovimentacaoData) =>
    api.post<Movimentacao>('/roupas', data),

  update: (id: string, data: Partial<Omit<CreateMovimentacaoData, 'pessoa_id'>>) =>
    api.patch<Movimentacao>(`/roupas/${id}`, data),

  remove: (id: string) =>
    api.delete(`/roupas/${id}`),
}
