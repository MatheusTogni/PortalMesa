import { api } from '.'

export interface FinanceiroCategoria {
  id: string
  nome: string
  created_at: string
}

export type CreateFinanceiroCategoriaData = Pick<FinanceiroCategoria, 'nome'>
export type UpdateFinanceiroCategoriaData = Partial<CreateFinanceiroCategoriaData>

export interface FinanceiroLancamento {
  id: string
  categoria_id: string
  categoria_nome: string
  tipo: 'entrada' | 'saida'
  descricao: string
  valor: number
  data: string
  observacoes?: string
  created_at: string
  updated_at?: string
  gerado_por_venda: boolean
}

export type CreateFinanceiroLancamentoData = Pick<FinanceiroLancamento, 'categoria_id' | 'tipo' | 'descricao' | 'valor' | 'data'> &
  Partial<Pick<FinanceiroLancamento, 'observacoes'>>
export type UpdateFinanceiroLancamentoData = Partial<CreateFinanceiroLancamentoData>

export const financeiroApi = {
  listCategorias: () =>
    api.get<FinanceiroCategoria[]>('/financeiro/categorias'),

  createCategoria: (data: CreateFinanceiroCategoriaData) =>
    api.post<FinanceiroCategoria>('/financeiro/categorias', data),

  updateCategoria: (id: string, data: UpdateFinanceiroCategoriaData) =>
    api.put<FinanceiroCategoria>(`/financeiro/categorias/${id}`, data),

  removeCategoria: (id: string) =>
    api.delete(`/financeiro/categorias/${id}`),

  listLancamentos: (params?: { data_inicio?: string; data_fim?: string }) =>
    api.get<FinanceiroLancamento[]>('/financeiro/lancamentos', { params }),

  getLancamento: (id: string) =>
    api.get<FinanceiroLancamento>(`/financeiro/lancamentos/${id}`),

  createLancamento: (data: CreateFinanceiroLancamentoData) =>
    api.post<FinanceiroLancamento>('/financeiro/lancamentos', data),

  updateLancamento: (id: string, data: UpdateFinanceiroLancamentoData) =>
    api.put<FinanceiroLancamento>(`/financeiro/lancamentos/${id}`, data),

  removeLancamento: (id: string) =>
    api.delete(`/financeiro/lancamentos/${id}`),
}
