import { api } from '.'

export const familiasApi = {
  list: (search?: string) =>
    api.get('/familias', { params: search ? { search } : {} }),

  get: (id: string) =>
    api.get(`/familias/${id}`),

  getMembros: (id: string) =>
    api.get(`/familias/${id}/membros`),

  buscarMembros: (search: string) =>
    api.get('/familias/buscar-membros', { params: { search } }),

  create: (data: { nome: string }) =>
    api.post('/familias', data),

  update: (id: string, data: { nome: string }) =>
    api.put(`/familias/${id}`, data),

  remove: (id: string) =>
    api.delete(`/familias/${id}`),

  vincular: (familiaId: string, id: string) =>
    api.patch(`/familias/${familiaId}/vincular`, { id }),

  desvincular: (membroId: string) =>
    api.patch(`/familias/desvincular/${membroId}`),
}
