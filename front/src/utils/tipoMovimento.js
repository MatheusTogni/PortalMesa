export function getTipoTagProps(tipo) {
  return tipo === 'entrada'
    ? { severity: 'success', value: 'Entrada' }
    : { severity: 'danger', value: 'Saída' }
}
