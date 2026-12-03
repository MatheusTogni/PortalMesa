import { api } from '.'
import type { ItemCadastro } from './pessoas.api'

export interface ResponsavelCrianca {
  id: string
  nome: string
  telefone: string | null
}

export interface Crianca {
  id: string
  nome: string
  data_nascimento: string | null
  escola_id: string | null
  escola_nome: string | null
  responsavel_nome: string | null
  responsavel_telefone: string | null
  observacoes: string | null
  responsaveis: ResponsavelCrianca[]
  oficinas: ItemCadastro[]
  created_at: string
  updated_at: string
}

// É preciso informar responsavel_ids (pessoas com ficha) ou responsavel_nome.
export interface SalvarCriancaData {
  nome: string
  data_nascimento?: string | null
  escola_id?: string | null
  responsavel_nome?: string | null
  responsavel_telefone?: string | null
  observacoes?: string | null
  responsavel_ids: string[]
  oficina_ids?: string[]
}

export const criancasApi = {
  list: (search?: string, limit?: number) =>
    api.get<Crianca[]>('/social/criancas', { params: { ...(search ? { search } : {}), ...(limit ? { limit } : {}) } }),

  get: (id: string) =>
    api.get<Crianca>(`/social/criancas/${id}`),

  create: (data: SalvarCriancaData) =>
    api.post<Crianca>('/social/criancas', data),

  update: (id: string, data: SalvarCriancaData) =>
    api.put<Crianca>(`/social/criancas/${id}`, data),

  remove: (id: string) =>
    api.delete(`/social/criancas/${id}`),
}
