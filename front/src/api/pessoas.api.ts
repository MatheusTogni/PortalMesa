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
}

export interface ItemCadastro {
  id: string
  nome: string
}

// Filho é uma pessoa ligada ao responsável (soc_pessoas_responsaveis).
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
  oficina_ids: string[]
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
  escola_id: string | null
  escola_nome: string | null
  trabalha: boolean | null
  local_trabalho: string | null
  faixa_renda: string | null
  desempregado_desde: string | null
  procura_emprego: boolean | null
  area_emprego_id: string | null
  area_emprego_nome: string | null
  participa_oficina: boolean | null
  recebe_auxilio: boolean | null
  credito_brecho: string | null
  updated_at: string
  filhos: Filho[]
  responsaveis: ItemCadastro[]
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
  escola_id?: string | null
  trabalha?: boolean | null
  local_trabalho?: string | null
  faixa_renda?: string | null
  desempregado_desde?: string | null
  procura_emprego?: boolean | null
  area_emprego_id?: string | null
  participa_oficina?: boolean | null
  recebe_auxilio?: boolean | null
  credito_brecho?: number | null
  filhos: SalvarFilhoData[]
  oficina_ids: string[]
  auxilio_ids: string[]
}

export interface DuplicateResult {
  campo: string
  nome: string
}

export const pessoasApi = {
  list: (search?: string, limit?: number) =>
    api.get<Pessoa[]>('/social/pessoas', { params: { ...(search ? { search } : {}), ...(limit ? { limit } : {}) } }),

  get: (id: string) =>
    api.get<PessoaFicha>(`/social/pessoas/${id}`),

  create: (data: SalvarPessoaData) =>
    api.post<PessoaFicha>('/social/pessoas', data),

  update: (id: string, data: SalvarPessoaData) =>
    api.put<PessoaFicha>(`/social/pessoas/${id}`, data),

  remove: (id: string) =>
    api.delete(`/social/pessoas/${id}`),

  checkDuplicate: (nome?: string, telefone?: string, excludeId?: string) =>
    api.post<DuplicateResult | null>('/social/pessoas/check-duplicate', { nome, telefone, excludeId }),
}
