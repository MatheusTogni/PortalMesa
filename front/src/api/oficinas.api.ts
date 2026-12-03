import { api } from '.'
import type { ItemCadastro } from './pessoas.api'

export interface Oficina {
  id: string
  nome: string
  descricao: string | null
  dias_horario: string | null
  ativa: boolean
  professores: ItemCadastro[]
  total_inscritos: number
  created_at: string
}

export interface SalvarOficinaData {
  nome: string
  descricao?: string | null
  dias_horario?: string | null
  ativa: boolean
  professor_ids: string[]
}

export interface Inscricao {
  id: string
  crianca_id: string | null
  pessoa_id: string | null
  nome: string
  tipo: 'crianca' | 'adulto'
  data_nascimento: string | null
  data_inicio: string
  data_fim: string | null
  responsavel_nome: string | null
  telefone: string | null
  observacoes: string | null
}

export interface AlunoChamada extends Inscricao {
  presente: boolean | null
}

export interface Chamada {
  aula: { id: string; observacao: string | null; updated_at: string; usuario_nome: string | null } | null
  alunos: AlunoChamada[]
}

export interface SalvarChamadaData {
  data: string
  observacao?: string | null
  presencas: { inscricao_id: string; presente: boolean }[]
}

export interface FrequenciaAluno extends Inscricao {
  aulas: number
  presentes: number
  faltas: number
  faltas_seguidas: number
  percentual: number | null
}

export interface Frequencia {
  total_aulas: number
  alunos: FrequenciaAluno[]
}

export const oficinasApi = {
  list: () =>
    api.get<Oficina[]>('/oficinas'),

  get: (id: string) =>
    api.get<Oficina>(`/oficinas/${id}`),

  create: (data: SalvarOficinaData) =>
    api.post<Oficina>('/oficinas', data),

  update: (id: string, data: SalvarOficinaData) =>
    api.put<Oficina>(`/oficinas/${id}`, data),

  remove: (id: string) =>
    api.delete(`/oficinas/${id}`),

  listProfessores: () =>
    api.get<ItemCadastro[]>('/oficinas/professores'),

  listInscricoes: (oficinaId: string, encerradas = false) =>
    api.get<Inscricao[]>(`/oficinas/${oficinaId}/inscricoes`, { params: encerradas ? { encerradas: 'true' } : {} }),

  inscrever: (oficinaId: string, aluno: { crianca_id: string } | { pessoa_id: string }) =>
    api.post(`/oficinas/${oficinaId}/inscricoes`, aluno),

  removerInscricao: (inscricaoId: string) =>
    api.delete(`/oficinas/inscricoes/${inscricaoId}`),

  getChamada: (oficinaId: string, data: string) =>
    api.get<Chamada>(`/oficinas/${oficinaId}/chamada`, { params: { data } }),

  salvarChamada: (oficinaId: string, payload: SalvarChamadaData) =>
    api.put<Chamada>(`/oficinas/${oficinaId}/chamada`, payload),

  removerChamada: (oficinaId: string, data: string) =>
    api.delete(`/oficinas/${oficinaId}/chamada`, { params: { data } }),

  frequencia: (oficinaId: string, inicio: string, fim: string) =>
    api.get<Frequencia>('/oficinas/frequencia', { params: { oficina_id: oficinaId, inicio, fim } }),

  semChamadaHoje: () =>
    api.get<Pick<Oficina, 'id' | 'nome' | 'dias_horario'>[]>('/oficinas/sem-chamada-hoje'),
}
