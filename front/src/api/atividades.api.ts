import { api } from '.'

export interface Atividade {
  id: string
  nome: string
  modulo: 'esportes' | 'artes'
  descricao?: string
  local?: string
  horario?: string
  ativo: boolean
  total_alunos: number
  created_at: string
  updated_at?: string
}

export interface Aluno {
  id: string
  nome: string
  telefone?: string
  endereco?: string
  bairro?: string
  data_nascimento?: string
  responsavel?: string
  telefone_responsavel?: string
  observacoes?: string
  ativo: boolean
  created_at: string
  updated_at?: string
}

export interface Chamada {
  id: string
  atividade_id: string
  atividade_nome?: string
  modulo?: string
  data_aula: string
  observacoes?: string
  total_presentes: number
  created_at: string
}

export interface ChamadaDetalhes extends Chamada {
  frequencias: FrequenciaItem[]
}

export interface FrequenciaItem {
  chamada_id: string
  aluno_id: string
  aluno_nome: string
  presente: boolean
}

export interface RelatorioFrequencia {
  aluno_id: string
  aluno_nome: string
  atividade_id: string
  atividade_nome: string
  modulo: string
  total_aulas: number
  total_presencas: number
  percentual_frequencia: number
}

export const atividadesApi = {
  // Atividades
  listAtividades: (modulo?: string) =>
    api.get<Atividade[]>('/atividades', { params: modulo ? { modulo } : undefined }),

  getAtividade: (id: string) =>
    api.get<Atividade>(`/atividades/${id}`),

  createAtividade: (data: { nome: string; modulo: string; descricao?: string; local?: string; horario?: string }) =>
    api.post<Atividade>('/atividades', data),

  updateAtividade: (id: string, data: Partial<Omit<Atividade, 'id' | 'modulo' | 'total_alunos' | 'created_at' | 'updated_at'>>) =>
    api.patch<Atividade>(`/atividades/${id}`, data),

  removeAtividade: (id: string) =>
    api.delete(`/atividades/${id}`),

  // Alunos
  listAlunos: (search?: string) =>
    api.get<Aluno[]>('/atividades/alunos/lista', { params: search ? { search } : undefined }),

  getAluno: (id: string) =>
    api.get<Aluno>(`/atividades/alunos/${id}`),

  createAluno: (data: Omit<Aluno, 'id' | 'ativo' | 'created_at' | 'updated_at'>) =>
    api.post<Aluno>('/atividades/alunos', data),

  updateAluno: (id: string, data: Partial<Omit<Aluno, 'id' | 'created_at' | 'updated_at'>>) =>
    api.patch<Aluno>(`/atividades/alunos/${id}`, data),

  removeAluno: (id: string) =>
    api.delete(`/atividades/alunos/${id}`),

  // Vínculos
  alunosByAtividade: (atividadeId: string) =>
    api.get<Aluno[]>(`/atividades/${atividadeId}/alunos`),

  atividadesByAluno: (alunoId: string) =>
    api.get<Atividade[]>(`/atividades/alunos/${alunoId}/atividades`),

  vincular: (aluno_id: string, atividade_id: string) =>
    api.post('/atividades/vincular', { aluno_id, atividade_id }),

  desvincular: (alunoId: string, atividadeId: string) =>
    api.delete(`/atividades/vincular/${alunoId}/${atividadeId}`),

  // Chamadas
  listChamadas: (atividadeId?: string, modulo?: string) =>
    api.get<Chamada[]>('/atividades/chamadas/lista', {
      params: {
        ...(atividadeId ? { atividadeId } : {}),
        ...(modulo ? { modulo } : {}),
      },
    }),

  getChamada: (id: string) =>
    api.get<ChamadaDetalhes>(`/atividades/chamadas/${id}`),

  createChamada: (data: { atividade_id: string; data_aula?: string; observacoes?: string; alunos_presentes: string[] }) =>
    api.post<ChamadaDetalhes>('/atividades/chamadas', data),

  updateChamada: (id: string, data: { data_aula?: string; observacoes?: string; alunos_presentes?: string[] }) =>
    api.patch<ChamadaDetalhes>(`/atividades/chamadas/${id}`, data),

  // Relatórios
  relatorioFrequencia: (atividadeId?: string, alunoId?: string, modulo?: string) =>
    api.get<RelatorioFrequencia[]>('/atividades/relatorio/frequencia', {
      params: {
        ...(atividadeId ? { atividadeId } : {}),
        ...(alunoId ? { alunoId } : {}),
        ...(modulo ? { modulo } : {}),
      },
    }),

  frequenciaByAluno: (alunoId: string) =>
    api.get<FrequenciaItem[]>(`/atividades/relatorio/aluno/${alunoId}`),

  buscarPessoas: (search?: string) =>
    api.get('/atividades/pessoas/busca', { params: search ? { search } : undefined }),
}
