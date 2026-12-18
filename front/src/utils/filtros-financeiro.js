import { formatCurrency } from '@/utils/currency'

// O Select não trata opção com valor null como preenchida (o rótulo ficava por cima); 'todas' = sem filtro.
export const TODAS_CONTAS = 'todas'

export function filtrosExtrasVazios() {
  return {
    conta: TODAS_CONTAS,
    nota: null,
    documento: '',
    valorMin: null,
    valorMax: null,
    excluirValores: [],
    excluirTextos: [],
  }
}

export function opcoesDeConta(contas) {
  return [
    { label: 'Todas as contas', value: TODAS_CONTAS },
    { label: 'Manual', value: 'manual' },
    ...contas.map((c) => ({ label: `Ag. ${c.agencia} · C/C ${c.conta}`, value: c.id })),
  ]
}

export function contarExtras(f) {
  return (f.conta !== TODAS_CONTAS ? 1 : 0) + (f.nota ? 1 : 0) + (f.documento?.trim() ? 1 : 0) + (f.valorMin != null || f.valorMax != null ? 1 : 0) + f.excluirValores.length + f.excluirTextos.length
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
  return l.conta_id ? `Ag. ${l.conta_agencia} · C/C ${l.conta_numero}` : 'Manual'
}

// Valor do tooltip de um texto cortado na tabela: só para textos longos (curtos e "—" cabem inteiros).
export function textoLongo(t) {
  return t && t.length > 30 ? t : null
}
