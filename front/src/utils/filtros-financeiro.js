import { formatCurrency } from '@/utils/currency'

export function filtrosExtrasVazios() {
  return { nota: null, documento: '', valorMin: null, valorMax: null, excluirValores: [], excluirTextos: [] }
}

export function contarExtras(f) {
  return (f.nota ? 1 : 0) + (f.documento?.trim() ? 1 : 0) + (f.valorMin != null || f.valorMax != null ? 1 : 0) + f.excluirValores.length + f.excluirTextos.length
}

export function labelValorComSinal(v) {
  return v > 0 ? `+${formatCurrency(v)}` : formatCurrency(v)
}

export function labelFaixa({ valorMin, valorMax }) {
  if (valorMin != null && valorMax != null) return `De ${formatCurrency(valorMin)} a ${formatCurrency(valorMax)}`
  if (valorMin != null) return `A partir de ${formatCurrency(valorMin)}`
  return `Até ${formatCurrency(valorMax)}`
}

export function labelConta(l) {
  return l.conta_id ? `Ag. ${l.conta_agencia} · C/C ${l.conta_numero}` : 'Dinheiro'
}
