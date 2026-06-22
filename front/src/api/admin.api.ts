import { api } from '.'

export const adminApi = {
  getResumo: () => api.get('/admin/resumo').then(r => r.data),
  getAtividadesRecentes: () => api.get('/admin/atividades-recentes').then(r => r.data),
  getUsuarios: () => api.get('/admin/usuarios').then(r => r.data),
}
