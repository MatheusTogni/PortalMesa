export const ESTADOS_CIVIS = [
  { label: 'Solteiro(a)', value: 'solteiro' },
  { label: 'Casado(a)', value: 'casado' },
  { label: 'União estável', value: 'uniao_estavel' },
  { label: 'Separado(a) / Divorciado(a)', value: 'separado' },
  { label: 'Viúvo(a)', value: 'viuvo' },
]

export const FAIXAS_RENDA = [
  { label: 'Até R$ 500', value: 'ate_500' },
  { label: 'R$ 500 a R$ 1.000', value: '500_1000' },
  { label: 'R$ 1.000 a R$ 1.500', value: '1000_1500' },
  { label: 'R$ 1.500 a R$ 2.000', value: '1500_2000' },
  { label: 'R$ 2.000 a R$ 3.000', value: '2000_3000' },
  { label: 'Acima de R$ 3.000', value: 'acima_3000' },
]

export const TIPOS_DOCUMENTO = [
  { label: 'RG ou CPF', value: 'rg_cpf' },
  { label: 'Comprovante de residência', value: 'comprovante_residencia' },
  { label: 'Outro', value: 'outro' },
]

export const SIM_NAO = [
  { label: 'Sim', value: true },
  { label: 'Não', value: false },
]

export function labelDe(lista, valor) {
  return lista.find((i) => i.value === valor)?.label ?? '—'
}

export function simNao(valor) {
  if (valor === true) return 'Sim'
  if (valor === false) return 'Não'
  return 'Não informado'
}
