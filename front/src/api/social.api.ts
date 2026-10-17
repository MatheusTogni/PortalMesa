import { api } from '.'
import type { Documento, ItemCadastro } from './pessoas.api'

export type TipoCadastro = 'areas-emprego' | 'escolas' | 'auxilios'

export interface Oficina {
  id: string
  nome: string
  descricao: string | null
  total_pessoas?: number
  created_at: string
}

export interface Visita {
  id: string
  pessoa_id: string
  pessoa_nome: string
  data_hora: string
  relato: string
  usuario_id: string | null
  usuario_nome: string | null
  created_at: string
}

export interface SalvarOficinaData {
  nome: string
  descricao?: string | null
}

export interface CreateVisitaData {
  pessoa_id: string
  data_hora: string
  relato: string
}

export const socialApi = {
  listCadastro: (tipo: TipoCadastro) =>
    api.get<ItemCadastro[]>(`/social/cadastros/${tipo}`),

  createCadastro: (tipo: TipoCadastro, nome: string) =>
    api.post<ItemCadastro>(`/social/cadastros/${tipo}`, { nome }),

  listOficinas: () =>
    api.get<Oficina[]>('/social/oficinas'),

  createOficina: (data: SalvarOficinaData) =>
    api.post<Oficina>('/social/oficinas', data),

  updateOficina: (id: string, data: SalvarOficinaData) =>
    api.put<Oficina>(`/social/oficinas/${id}`, data),

  removeOficina: (id: string) =>
    api.delete(`/social/oficinas/${id}`),

  listVisitas: (pessoaId?: string) =>
    api.get<Visita[]>('/social/visitas', { params: pessoaId ? { pessoa_id: pessoaId } : {} }),

  createVisita: (data: CreateVisitaData) =>
    api.post<Visita>('/social/visitas', data),

  updateVisita: (id: string, data: Partial<Omit<CreateVisitaData, 'pessoa_id'>>) =>
    api.put<Visita>(`/social/visitas/${id}`, data),

  removeVisita: (id: string) =>
    api.delete(`/social/visitas/${id}`),

  // `tipo` precisa ir antes do arquivo: o backend valida o tipo antes de gravar no disco.
  uploadDocumento: (pessoaId: string, tipo: string, arquivo: File) => {
    const form = new FormData()
    form.append('tipo', tipo)
    form.append('arquivo', arquivo)
    return api.post<Documento>(`/social/pessoas/${pessoaId}/documentos`, form, { timeout: 120000 })
  },

  downloadDocumento: (id: string) =>
    api.get<Blob>(`/social/documentos/${id}/arquivo`, { responseType: 'blob', timeout: 120000 }),

  removeDocumento: (id: string) =>
    api.delete(`/social/documentos/${id}`),
}
