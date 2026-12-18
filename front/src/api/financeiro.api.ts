import { api } from '.'

export interface PreviaImportacao {
  banco: string
  agencia: string
  conta: string
  total_arquivo: number
  novos: number
  repetidos: number
  ignorados_hoje: number
  data_inicio: string | null
  data_fim: string | null
  entradas: number
  saidas: number
  saldo: number | null
  saldo_data: string | null
}

export interface Importacao {
  id: string
  arquivo_nome: string
  data_inicio: string
  data_fim: string
  qtd_novos: number
  qtd_repetidos: number
  saldo: number | null
  saldo_data: string | null
  created_at: string
  agencia: string
  conta: string
  usuario_nome: string | null
}

export interface Conta {
  id: string
  banco: string
  agencia: string
  conta: string
}

export interface Lancamento {
  id: string
  data: string
  valor: number
  historico: string | null
  descricao: string | null
  documento: string | null
  conta_id: string
  nf_nome: string | null
  nf_mime_type: string | null
}

export interface ResumoLancamentos {
  entradas: number
  saidas: number
  saldo: number
  quantidade: number
}

export interface FiltroLancamentos {
  inicio?: string
  fim?: string
  tipo?: 'entrada' | 'saida'
  search?: string
  conta_id?: string
  nota?: 'com' | 'sem'
  documento?: string
  valor_min?: number
  valor_max?: number
  excluir_valores?: string
  excluir_textos?: string
}

function formArquivo(arquivo: File) {
  const form = new FormData()
  form.append('arquivo', arquivo)
  return form
}

export const financeiroApi = {
  previa: (arquivo: File) =>
    api.post<PreviaImportacao>('/financeiro/importacoes/previa', formArquivo(arquivo), { timeout: 60000 }),
  importar: (arquivo: File) =>
    api.post<PreviaImportacao & { id: string }>('/financeiro/importacoes', formArquivo(arquivo), { timeout: 60000 }),
  importacoes: () => api.get<Importacao[]>('/financeiro/importacoes'),
  excluirImportacao: (id: string) => api.delete(`/financeiro/importacoes/${id}`),
  contas: () => api.get<Conta[]>('/financeiro/contas'),
  lancamentos: (params: FiltroLancamentos) => api.get<Lancamento[]>('/financeiro/lancamentos', { params }),
  resumo: (params: FiltroLancamentos) => api.get<ResumoLancamentos>('/financeiro/lancamentos/resumo', { params }),
  anexarNota: (id: string, arquivo: File) =>
    api.post<Pick<Lancamento, 'id' | 'nf_nome' | 'nf_mime_type'>>(
      `/financeiro/lancamentos/${id}/nota-fiscal`,
      formArquivo(arquivo),
      { timeout: 120000 },
    ),
  baixarNota: (id: string) =>
    api.get<Blob>(`/financeiro/lancamentos/${id}/nota-fiscal`, { responseType: 'blob', timeout: 120000 }),
  removerNota: (id: string) => api.delete(`/financeiro/lancamentos/${id}/nota-fiscal`),
}
