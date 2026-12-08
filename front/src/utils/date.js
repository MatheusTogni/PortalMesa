export function parseLocalDate(str) {
  if (!str) return new Date(NaN)
  const [y, m, d] = String(str).split('T')[0].split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDate(str) {
  const d = parseLocalDate(str)
  if (isNaN(d)) return '—'
  return d.toLocaleDateString('pt-BR')
}

export function toISODate(d) {
  if (!d) return null
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export function formatDateTime(str) {
  const d = new Date(str)
  if (isNaN(d)) return '—'
  return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export function formatMonthYear(str) {
  const d = parseLocalDate(str)
  if (isNaN(d)) return '—'
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

export function idade(str) {
  const nasc = parseLocalDate(str)
  if (isNaN(nasc)) return null
  const hoje = new Date()
  let anos = hoje.getFullYear() - nasc.getFullYear()
  if (hoje.getMonth() < nasc.getMonth() || (hoje.getMonth() === nasc.getMonth() && hoje.getDate() < nasc.getDate())) anos--
  return anos
}

export function tempoDesde(str) {
  const inicio = parseLocalDate(str)
  if (isNaN(inicio)) return '—'
  const hoje = new Date()
  const meses = Math.max(0, (hoje.getFullYear() - inicio.getFullYear()) * 12 + hoje.getMonth() - inicio.getMonth())
  const anos = Math.floor(meses / 12)
  const resto = meses % 12
  const partes = []
  if (anos) partes.push(`${anos} ${anos === 1 ? 'ano' : 'anos'}`)
  if (resto) partes.push(`${resto} ${resto === 1 ? 'mês' : 'meses'}`)
  return partes.length ? partes.join(' e ') : 'menos de 1 mês'
}

export function formatDataExtenso(d = new Date()) {
  const texto = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}
