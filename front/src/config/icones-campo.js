// Ícone de cada tipo de campo de formulário. O mesmo campo usa o mesmo ícone em qualquer tela:
// use <CampoIcone campo="telefone" /> dentro do IconField em vez de escolher um ícone na hora.
export const ICONES_CAMPO = {
  // pessoas e acesso
  pessoa: 'pi pi-user', // nome de pessoa/criança/responsável, busca de pessoa
  responsaveis: 'pi pi-users',
  professores: 'pi pi-graduation-cap',
  login: 'pi pi-at',
  senha: 'pi pi-lock',
  modulos: 'pi pi-th-large',

  // dados pessoais
  nascimento: 'pi pi-calendar-plus',
  telefone: 'pi pi-phone',
  estado_civil: 'pi pi-heart',
  bairro: 'pi pi-map',
  endereco: 'pi pi-map-marker',
  escola: 'pi pi-building-columns',
  local_trabalho: 'pi pi-building',
  area_emprego: 'pi pi-briefcase',
  renda: 'pi pi-wallet',
  auxilios: 'pi pi-gift',
  documento: 'pi pi-file',

  // genéricos
  data: 'pi pi-calendar',
  horario: 'pi pi-clock',
  quantidade: 'pi pi-hashtag',
  valor: 'pi pi-money-bill',
  texto: 'pi pi-align-left', // descrição, observações, relato
  nome_item: 'pi pi-tag', // nome de categoria/escola/auxílio etc.
  categoria: 'pi pi-tag',
  oficina: 'pi pi-palette',
  evento: 'pi pi-ticket',
  produto: 'pi pi-box',
  conta_bancaria: 'pi pi-building-columns',
  situacao_brecho: 'pi pi-filter', // filtro "pode / já retirou no brechó este mês"
}
