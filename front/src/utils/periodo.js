import { formatDate, toISODate } from '@/utils/date'

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function periodoDoMes(d) {
  const inicio = new Date(d.getFullYear(), d.getMonth(), 1)
  const fim = new Date(d.getFullYear(), d.getMonth() + 1, 0)
  return { inicio: toISODate(inicio), fim: toISODate(fim), label: `${MESES[d.getMonth()]}/${d.getFullYear()}` }
}

// opcao: mes_atual | mes_anterior | mes | dia | personalizado → { opcao, inicio, fim (AAAA-MM-DD), label }
export function calcularPeriodo(opcao, valores = {}) {
  const hoje = new Date()
  if (opcao === 'mes_atual') return { opcao, ...periodoDoMes(hoje), label: 'Este mês' }
  if (opcao === 'mes_anterior') {
    return { opcao, ...periodoDoMes(new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1)), label: 'Mês anterior' }
  }
  if (opcao === 'mes') return { opcao, ...periodoDoMes(valores.mes) }
  if (opcao === 'dia') {
    const d = toISODate(valores.dia)
    return { opcao, inicio: d, fim: d, label: formatDate(d) }
  }
  const inicio = toISODate(valores.inicio)
  const fim = toISODate(valores.fim)
  return { opcao, inicio, fim, label: `${formatDate(inicio)} a ${formatDate(fim)}` }
}
