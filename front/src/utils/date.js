export function parseLocalDate(str) {
  if (!str) return new Date(NaN)
  const [y, m, d] = String(str).split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDate(str) {
  const d = parseLocalDate(str)
  if (isNaN(d)) return '—'
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}
