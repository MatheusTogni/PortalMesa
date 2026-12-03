import { api } from '.'

export interface Pessoa {
  id: string
  nome: string
  telefone?: string
  endereco?: string
  bairro?: string
  qtd_filhos?: number
  created_at: string
  ultima_movimentacao?: string | null
  retirou_no_mes?: boolean
}

export type SituacaoRetirada = 'pode' | 'nao_pode'

export interface ItemCadastro {
  id: string
  nome: string
}

// Filho é uma criança (soc_criancas) ligada ao responsável.
export interface Filho {
  id: string
  nome: string
  data_nascimento: string | null
  escola_id: string | null
  escola_nome: string | null
  oficinas: ItemCadastro[]
}

export interface SalvarFilhoData {
  id?: string
  nome: string
  data_nascimento?: string | null
  escola_id?: string | null
}

export interface Documento {
  id: string
  tipo: 'rg_cpf' | 'comprovante_residencia' | 'outro'
  nome_original: string
  mime_type: string
  tamanho: number
  created_at: string
}

export interface PessoaFicha extends Pessoa {
  data_nascimento: string | null
  estado_civil: string | null
  trabalha: boolean | null
  local_trabalho: string | null
  faixa_renda: string | null
  desempregado_desde: string | null
  procura_emprego: boolean | null
  area_emprego_id: string | null
  area_emprego_nome: string | null
  recebe_auxilio: boolean | null
  credito_brecho: string | null
  updated_at: string
  filhos: Filho[]
  oficinas: ItemCadastro[]
  auxilios: ItemCadastro[]
  documentos: Documento[]
  pendencias: string[]
}

export interface SalvarPessoaData {
  nome: string
  telefone?: string | null
  endereco?: string | null
  bairro?: string | null
  qtd_filhos: number
  data_nascimento?: string | null
  estado_civil?: string | null
  trabalha?: boolean | null
  local_trabalho?: string | null
  faixa_renda?: string | null
  desempregado_desde?: string | null
  procura_emprego?: boolean | null
  area_emprego_id?: string | null
  recebe_auxilio?: boolean | null
  credito_brecho?: number | null
  filhos: SalvarFilhoData[]
  auxilio_ids: string[]
}

export interface DuplicateResult {
  campo: string
  nome: string
}

export const pessoasApi = {
  // situacao: 'pode' = não retirou no brechó este mês; 'nao_pode' = já retirou.
  list: (search?: string, limit?: number, situacao?: SituacaoRetirada) =>
    api.get<Pessoa[]>('/social/pessoas', {
      params: { ...(search ? { search } : {}), ...(limit ? { limit } : {}), ...(situacao ? { situacao } : {}) },
    }),

  get: (id: string) =>
    api.get<PessoaFicha>(`/social/pessoas/${id}`),

  contagem: () =>
    api.get<{ pessoas: number; criancas: number }>('/social/pessoas/contagem'),

  create: (data: SalvarPessoaData) =>
    api.post<PessoaFicha>('/social/pessoas', data),

  update: (id: string, data: SalvarPessoaData) =>
    api.put<PessoaFicha>(`/social/pessoas/${id}`, data),

  remove: (id: string) =>
    api.delete(`/social/pessoas/${id}`),

  checkDuplicate: (nome?: string, telefone?: string, excludeId?: string) =>
    api.post<DuplicateResult | null>('/social/pessoas/check-duplicate', { nome, telefone, excludeId }),
}
