import { api } from '.'

export interface PessoaAcompanhamento {
  id: string
  familia_id?: string
  responsavel_id?: string
  nome: string
  data_nascimento?: string
  genero?: string
  documento?: string
  telefone?: string
  nacionalidade?: string
  endereco?: string
  bairro?: string
  ativo?: boolean
  observacoes?: string
  created_at: string
  updated_at?: string
}

export type CreatePessoaAcompanhamentoData = Pick<PessoaAcompanhamento, 'nome'> &
  Partial<Pick<PessoaAcompanhamento, 'data_nascimento' | 'genero' | 'documento' | 'telefone' | 'nacionalidade' | 'endereco' | 'bairro' | 'ativo' | 'observacoes' | 'responsavel_id' | 'familia_id'>>
export type UpdatePessoaAcompanhamentoData = Partial<CreatePessoaAcompanhamentoData>

export const pessoasAcompanhamentoApi = {
  list: (search?: string) =>
    api.get<PessoaAcompanhamento[]>('/pessoas-acompanhamento', { params: search ? { search } : {} }),

  get: (id: string) =>
    api.get<PessoaAcompanhamento>(`/pessoas-acompanhamento/${id}`),

  create: (data: CreatePessoaAcompanhamentoData) =>
    api.post<PessoaAcompanhamento>('/pessoas-acompanhamento', data),

  update: (id: string, data: UpdatePessoaAcompanhamentoData) =>
    api.put<PessoaAcompanhamento>(`/pessoas-acompanhamento/${id}`, data),

  remove: (id: string) =>
    api.delete(`/pessoas-acompanhamento/${id}`),
}
