import { api } from '.'

export const adminApi = {
  getResumo: () => api.get('/admin/resumo').then(r => r.data),
  getAtividadesRecentes: () => api.get('/admin/atividades-recentes').then(r => r.data),
  getUsuarios: () => api.get('/admin/usuarios').then(r => r.data),
  createUsuario: (data: { nome: string; login: string; senha: string; modulos: string[] }) => api.post('/admin/usuarios', data).then(r => r.data),
  updateUsuario: (id: string, data: { nome?: string; login?: string; modulos?: string[] }) => api.patch(`/admin/usuarios/${id}`, data).then(r => r.data),
  updateSenha: (id: string, senha: string) => api.patch(`/admin/usuarios/${id}/senha`, { senha }).then(r => r.data),
  removeUsuario: (id: string) => api.delete(`/admin/usuarios/${id}`),
}
