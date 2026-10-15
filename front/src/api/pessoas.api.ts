import { api } from '.'

export interface Pessoa {
  id: string
  nome: string
  telefone?: string
  endereco?: string
  bairro?: string
  qtd_filhos?: number
  created_at: string
  updated_at?: string
}

export type CreatePessoaData = Pick<Pessoa, 'nome'> & Partial<Pick<Pessoa, 'telefone' | 'endereco' | 'bairro' | 'qtd_filhos'>>
export type UpdatePessoaData = Partial<CreatePessoaData>

export interface DuplicateResult {
  campo: string
  nome: string
}

export const pessoasApi = {
  list: (search?: string, limit?: number) =>
    api.get<Pessoa[]>('/pessoas', { params: { ...(search ? { search } : {}), ...(limit ? { limit } : {}) } }),

  get: (id: string) =>
    api.get<Pessoa>(`/pessoas/${id}`),

  create: (data: CreatePessoaData) =>
    api.post<Pessoa>('/pessoas', data),

  update: (id: string, data: UpdatePessoaData) =>
    api.put<Pessoa>(`/pessoas/${id}`, data),

  remove: (id: string) =>
    api.delete(`/pessoas/${id}`),

  checkDuplicate: (nome?: string, telefone?: string, excludeId?: string) =>
    api.post<DuplicateResult | null>('/pessoas/check-duplicate', { nome, telefone, excludeId }),
}
