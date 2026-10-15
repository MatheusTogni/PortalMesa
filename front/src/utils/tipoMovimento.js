export function getTipoTagProps(tipo) {
  return tipo === 'entrada'
    ? { severity: 'success', value: 'Entrada' }
    : { severity: 'danger', value: 'Saída' }
}

export function getTipoRoupaTagProps(tipo) {
  return tipo === 'venda'
    ? { severity: 'info', value: 'Venda' }
    : { severity: 'success', value: 'Doação' }
}
