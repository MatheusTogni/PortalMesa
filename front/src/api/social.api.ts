import { api } from '.'
import type { Documento, ItemCadastro } from './pessoas.api'

export type TipoCadastro = 'areas-emprego' | 'escolas' | 'auxilios'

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

  updateCadastro: (tipo: TipoCadastro, id: string, nome: string) =>
    api.put<ItemCadastro>(`/social/cadastros/${tipo}/${id}`, { nome }),

  removeCadastro: (tipo: TipoCadastro, id: string) =>
    api.delete(`/social/cadastros/${tipo}/${id}`),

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
