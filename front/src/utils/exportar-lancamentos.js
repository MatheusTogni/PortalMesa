import { labelConta } from '@/utils/filtros-financeiro'

const FORMATO_MOEDA = '"R$" #,##0.00;[Red]-"R$" #,##0.00'

function dataLocal(iso) {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, d))
}

// lancamentos: lista já filtrada; filtros: linhas de texto descrevendo o que foi aplicado.
export async function exportarLancamentosExcel({ lancamentos, resumo, filtros, nomeArquivo }) {
  const { default: ExcelJS } = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Lançamentos', { views: [{ state: 'frozen', ySplit: 1 }] })

  ws.columns = [
    { header: 'Data', key: 'data', width: 12, style: { numFmt: 'dd/mm/yyyy' } },
    { header: 'Descrição', key: 'descricao', width: 40 },
    { header: 'Histórico', key: 'historico', width: 40 },
    { header: 'Documento', key: 'documento', width: 18 },
    { header: 'Conta', key: 'conta', width: 24 },
    { header: 'Valor', key: 'valor', width: 16, style: { numFmt: FORMATO_MOEDA } },
    { header: 'Nota fiscal', key: 'nota', width: 14 },
  ]

  for (const l of lancamentos) {
    ws.addRow({
      data: dataLocal(l.data),
      descricao: l.descricao ?? '',
      historico: l.historico ?? '',
      documento: l.documento ?? '',
      conta: labelConta(l),
      valor: l.valor,
      nota: l.valor < 0 ? (l.qtd_notas ? `Sim (${l.qtd_notas})` : 'Não') : '',
    })
  }

  const cabecalho = ws.getRow(1)
  cabecalho.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  cabecalho.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2A78D6' } }
  ws.autoFilter = { from: 'A1', to: 'G1' }

  ws.addRow([])
  for (const [rotulo, valor] of [
    ['Entradas', resumo.entradas],
    ['Saídas', resumo.saidas],
    ['Saldo', resumo.saldo],
  ]) {
    const linha = ws.addRow({ historico: rotulo, valor })
    linha.font = { bold: true }
  }

  const info = wb.addWorksheet('Filtros')
  info.columns = [{ width: 80 }]
  info.addRow(['Filtros aplicados']).font = { bold: true }
  filtros.forEach((f) => info.addRow([f]))
  info.addRow([])
  info.addRow([`Gerado em ${new Date().toLocaleString('pt-BR')}`])

  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nomeArquivo
  a.click()
  URL.revokeObjectURL(url)
}
