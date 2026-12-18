# CLAUDE.md — OficinasMesa

## Manutenção deste arquivo

Após cada melhoria ou atualização no projeto, revisar este arquivo e verificar se algo precisa ser atualizado — novas regras, novos módulos, mudanças de arquitetura, novos padrões adotados. Este arquivo deve sempre refletir o estado atual do projeto.

## Regras obrigatórias

- **`front` usa TypeScript** (`<script setup>` sem `lang="ts"` mas com arquivos `.ts` em api/stores/router/composables) — decisão específica deste projeto. Não aplicar a regra genérica "nunca TypeScript no frontend" aqui.
- **Composition API com `<script setup>`** em todos os componentes Vue, novos ou editados. Nunca usar Options API (`export default {}`).
- Não criar arquivos de documentação ou README a não ser que o usuário peça explicitamente.
- Não adicionar comentários no código a não ser que o motivo seja não-óbvio.

### Convenções de UI (PrimeVue) — `front`

- **Todo `Dialog` precisa de `:draggable="false"`** — PrimeVue Dialog é arrastável por padrão, isso deve ser sempre desabilitado explicitamente.
- **Nunca usar a prop `text` do `Button`** para botões de ação com label (botão sem borda/preenchimento pareceria um link). Esses usam `severity` + opcionalmente a classe `btn-soft` (ver regra de cores abaixo). Exceção: botões só-ícone (fechar, voltar, editar/excluir em linha, hambúrguer) usam o componente `components/IconButton.vue`, que força `:text="true"` internamente — ícone solto, sem fundo/borda/círculo ao redor. **Cor do ícone pela prop `tipo`** (nunca `severity` nem cor por tela), mesma lógica dos botões: `consulta` azul (visualizar, ver inscritos, resumo, baixar), `grava` verde (editar, + cadastrar/somar), `exclui` vermelho (excluir, remover, − retirar), `seguranca` laranja (trocar senha) e `neutro` cinza, o padrão (fechar, voltar, limpar o que não está gravado, ícones do header). O `aria-label` do `IconButton` também vira tooltip (`v-tooltip.top`, diretiva registrada globalmente em `main.ts`) — sempre passar `aria-label` em botões de ação.
- **Cor do botão = tipo da ação; intensidade = importância:**
  - Verde (`severity="success"`): grava — inserir/alterar (Nova Doação, Cadastrar, Salvar, Registrar, Confirmar, Revisar, Editar).
  - Azul (sem `severity`, primary da marca): consulta — relatórios, filtros, buscar, entrar.
  - Vermelho (`severity="danger"`): excluir e **Cancelar / Fechar / Voltar** (vermelho **sólido**, sem `btn-soft`, nos formulários e em confirmações que não são de exclusão; na confirmação de exclusão o Cancelar é cinza suave).
  - Cinza (`severity="secondary"`): só o Cancelar da confirmação de exclusão.
  - **Sólido** = ação principal da tela/diálogo (normalmente uma só). **Suave** (classe `btn-soft`, definida em `style.css`: fundo claro + texto escuro da mesma cor) = ações secundárias. Nunca usar `outlined` em botões com label nem `warn`/`info`/`help` como cor de ação.
  - Botão de filtro: sempre `btn-soft` azul (o label já mostra o período ativo).
  - **Formato** (global em `style.css`, igual ao "Entrar" do login): botão sólido = degradê da própria cor (`--btn-de` → `--btn-ate`, definidos por severidade) + negrito, sem sombra, altura igual à dos campos. Não estilizar botão por tela; para um botão fora desse visual (caso excepcional) usar a classe `btn-plano`; o "Sair" do menu segue o padrão (vermelho sólido).
  - Confirmação de exclusão: `acceptProps: { severity: 'danger' }`, `rejectProps: { label: 'Cancelar', severity: 'secondary', class: 'btn-soft' }` (cinza, para não ficar dois vermelhos lado a lado).
- **Campos de formulário sempre com rótulo dentro do campo + ícone à esquerda**, nunca label separado acima do campo. Padrão: `<FloatLabel variant="in"><IconField><CampoIcone campo="telefone" /><InputText id="x" name="x" fluid /></IconField><label for="x">Label</label></FloatLabel>`. Vale também para Select, MultiSelect, DatePicker, AutoComplete, InputNumber e Textarea (o recuo do ícone nesses fica em `style.css`).
- **Select dentro de `FloatLabel` nunca tem opção com `value: null`**: o PrimeVue mostra o texto da opção, mas trata o campo como vazio e o rótulo fica por cima. Usar um valor-sentinela (ex.: `'todas'`, `'manual'`) e converter para `null` ao montar o payload/params.
- **Ícone do campo vem de `src/config/icones-campo.js`** via `components/CampoIcone.vue` (`campo="pessoa" | "telefone" | "data" | "texto" | ...`): o mesmo tipo de campo usa o mesmo ícone em todas as telas. Nunca escolher um `pi-*` solto num campo; se o tipo não existir no mapa, adicionar lá.
- **Foco** = borda azul (`primary.500`) + anel suave, e o ícone do campo fica azul (`style.css`).
- **Tema claro/escuro**: `composables/useTema.ts` (classe `app-dark` no `<html>`, também o `darkModeSelector` do PrimeVue; preferência salva em `localStorage['tema']`, senão segue o sistema) e `components/TemaToggle.vue` (no login e no canto direito do header, ao lado do título da página). Cores sempre por token (`var(--surface)`, `var(--bg)`, `var(--border)`, `var(--p-*)`), nunca `#ffffff` fixo em fundo.
- **Validação de formulário via `@primevue/forms` + `zod`** — `<Form :resolver="zodResolver(schema)" @submit="...">`, erros exibidos com `<Message v-if="$form.campo?.invalid">`.
- **Barra de listagem via `components/ListToolbar.vue`**: `v-model:search` + `search-placeholder` (a busca ocupa toda a largura livre até os filtros/ações), slot `#filters` (botão de filtro, fica ao lado da busca e vira só ícone em telas ≤640px) e slot `#actions` (botões de criar; no mobile ocupam a largura toda numa linha abaixo).
- **Listas grandes nunca são carregadas inteiras para sugestão/seleção**: campo de busca de pessoa/criança usa `AutoComplete` com busca no servidor via `composables/useBuscaRemota.ts` (`:minLength="2"`, `:delay="350"`, até 20 sugestões; `GET /social/pessoas` e `/social/criancas` aceitam `search` + `limit`). Nunca `MultiSelect`/`Select` com todas as pessoas. Totais vêm de endpoints de contagem (`/social/pessoas/contagem`, `/roupas/resumo-mes`), não de `.length` da lista.
- **DataTable que pode crescer** (movimentações, lançamentos, visitas, crianças etc.) usa `:paginator="lista.length > 20" :rows="20"`. Exceção: Lançamentos do financeiro tem seletor de registros por página (5, 10, 25, 50, Todos; padrão 25) no slot `#paginatorend`.
- **Bordas dos campos**: `formField.borderRadius: 10px` no preset (`main.ts`).
- **PrimeVue em português**: textos internos dos componentes (meses e dias do DatePicker, "Hoje", "Limpar", mensagens de lista vazia) vêm de `src/config/primevue-locale.ts`, passado como `locale` no `main.ts`. Texto em inglês num componente = chave faltando nesse arquivo.
- **DataTable** é zebrado globalmente (`style.css`): linhas pares em azul fraco (9% da cor da marca), sem efeito de hover na linha. Altura de linha única (`--altura-linha-tabela`, 56px): todas as listagens ficam com a mesma altura, então o conteúdo da célula cabe numa linha só (informação extra vai ao lado, não embaixo; texto longo cortado com `line-clamp: 1` e com o texto completo num `v-tooltip` ao passar o mouse, ex.: `textoLongo()` em `utils/filtros-financeiro.js`) e botões só-ícone dentro da tabela com 36px fixos. Não sobrescrever por tela. Exceção: lista com descrição longa que precisa ser lida no celular (hoje só Lançamentos do financeiro) troca a tabela por cartões em telas ≤640px (`composables/useTelaEstreita.ts` + `Paginator` com o mesmo seletor de registros por página), descrição em até 2 linhas.
- **Datas exibidas sempre via `formatDate()` de `src/utils/date.js`** (formato `dd/mm/aaaa`), nunca `toLocaleDateString` direto nem helper local.
- **Altura de campos e botões** é uma só: `--altura-controle` (44px) em `style.css`, aplicada como `min-height` a InputText, Select, MultiSelect e botões com label (o preset em `main.ts` só posiciona o rótulo interno). Não sobrescrever por tela.
- **Confirmação de exclusão via `useConfirm()`** (PrimeVue `ConfirmationService`), nunca dialog customizado — `confirm.require({ message, header, icon, acceptProps, rejectProps, accept })`.
- **Notificações via `useNotify()`** (`src/composables/useNotify.ts`, wrapper sobre `useToast()`), chamado como `notify(mensagem, tipo)`.
- **Gráficos via `primevue/chart`** (Chart.js). Cores de série fixas por categoria: roupas `#2a78d6`, calçados `#eb6834`, acessórios `#1baf7a`.
- Ícones usam PrimeIcons (`pi pi-*`). Exceção: comida/bebida do módulo `eventos` usam `components/ComidaBebidaIcone.vue` (SVG do Lucide em traço, com `currentColor`; PrimeIcons não tem esses ícones). Não usar emoji como ícone. Mapeamento de referência de ícones antigos (mdi) em `src/config/icon-map.js`.

## Como o projeto funciona

Sistema de gestão para uma instituição social.

- **`front`** (Vue 3 + PrimeVue 4.5.4) — único frontend do projeto. Um frontend legado em Vuetify (`old_front`) existiu, mas foi removido do repositório; se precisar consultar seu código, ver histórico do git antes desta remoção.

Backend (`back/`) é consumido pelo `front`.

### Módulos

`front` tem 6 módulos, mais a página **Início** (`/`, `pages/InicioPage.vue`: saudação com a data por extenso (`formatDataExtenso()` em `utils/date.js`), resumo em cartões no mesmo visual dos KPIs do financeiro, atalhos e favoritos com a cor do módulo de `config/modulos.js`):

- `social` — cadastro de adultos atendidos e das crianças, e acompanhamento social. Menu: Pessoas (`/social/pessoas`, ficha em `/social/pessoas/:id` com abas Ficha/Documentos/Visitas/Brechó), Crianças (`/social/criancas`; `?editar=<id>` abre o cadastro direto) e Visitas (`/social/visitas`).
  - **Adultos e crianças são tabelas separadas.** `soc_pessoas` = adultos (brechó, visitas, ficha completa; booleanos NULL = pergunta não respondida). `soc_criancas` = filhos **e** alunos das oficinas (o mesmo cadastro serve aos dois), com escola, observações e, quando a família não tem ficha, `responsavel_nome`/`responsavel_telefone`. `soc_criancas_responsaveis` (N:N) liga a criança aos responsáveis com ficha (mãe e pai). A API exige ao menos um responsável com ficha **ou** o nome do responsável.
  - O form do adulto gera uma linha de filho por `qtd_filhos`; cada linha cria/atualiza/vincula uma criança (com busca nas crianças já cadastradas). Criança desvinculada que ficou sem responsável, sem `responsavel_nome` e sem inscrição é apagada (`apagarCriancasSoltas` em `social/pessoas.service.ts`).
  - Listas de opções `soc_areas_emprego`, `soc_escolas`, `soc_auxilios`: criação inline via `CadastroItemFormDialog.vue` / `POST /social/cadastros/:tipo` (devolve o item existente se o nome já existir); edição/exclusão em Configurações > Cadastros Auxiliares (`PUT`/`DELETE`, só `admin`). Controller em `social/cadastros.controller.ts`.
  - Tabelas também: `soc_pessoas_auxilios`, `soc_documentos` e `soc_visitas`. **Só o módulo social cadastra/edita pessoas e crianças**; o `GET /social/pessoas` (lista) também é liberado para `roupas`.
  - **Documentos**: upload via multer (`FileInterceptor` em `social/documentos.controller.ts`), salvos em `<UPLOADS_DIR>/pessoas/<pessoa_id>/<uuid>.<ext>` (padrão `back/uploads/`, fora do git), PDF/JPG/PNG/WEBP até 10 MB. O front envia `tipo` **antes** do arquivo no `FormData` (validado no `fileFilter`). Download só autenticado (`GET /social/documentos/:id/arquivo`), nunca servir a pasta como estática.
  - **Cadastro completo** = `pendenciasCadastro()` em `social/pessoas.service.ts` (lista vazia), incluindo documentos `rg_cpf` e `comprovante_residencia`. Oficina não é mais pergunta da ficha (vem das inscrições). O `GET /social/pessoas/:id` já devolve `pendencias`.
- `roupas` — brechó (tabela `rou_movimentacoes`, pessoas vêm de `soc_pessoas`). Menu: Movimentações (`/roupas`, tela inicial do módulo; registro e edição via `components/MovimentacaoFormDialog.vue`, que não cadastra pessoa) e Indicadores (`/roupas/indicadores`, KPIs + gráficos calculados no front a partir de `roupasApi.list()`/`pessoasApi.list()`). **Venda é o padrão**; doação é exceção, sem valor e sujeita só ao limite de 1 retirada por mês.
  - **Crédito**: `soc_pessoas.credito_brecho` é liberado a cada ida (não acumula). Na venda, `valor` = total das peças, `credito_usado` = min(valor, crédito) gravado na movimentação; a pagar = `valor - credito_usado`. Nunca bloqueia por passar do crédito.
  - **Regras da venda** (só aviso, **nunca bloqueiam**: o back grava sempre; o front consulta `GET /roupas/pessoa/:id/elegibilidade` com a data da movimentação, mostra o aviso e pede confirmação via `useConfirm()` antes de seguir): no máximo 1 retirada (venda **ou doação**) por mês do calendário, valendo para os dois tipos; só na venda, da 2ª venda em diante (contando só vendas a partir de `DATA_INICIO_REGRAS` em `roupas.service.ts`) exige cadastro completo. A primeira venda na regra nova é liberada com aviso das pendências. A elegibilidade também devolve `ultima_retirada` (venda ou doação) e é liberada para o módulo `social` (usada no cadastro da pessoa). A lista de Pessoas também tem a coluna "Brechó este mês" (Pode retirar / Já retirou, só pela regra de 1 retirada por mês, `retirou_no_mes` em `social/pessoas.service.ts`) com a data da última retirada logo abaixo. A lista não tem filtro por situação na tela (o `GET /social/pessoas?situacao=pode|nao_pode` continua na API, sem uso no front).
- `oficinas` — oficinas, inscrições, chamada e frequência (tabelas `ofi_*`, backend em `back/src/oficinas/`). Menu: Oficinas e Inscritos (`/oficinas`, detalhe `/oficinas/:id` com inscritos; só `social`), Chamada (`/oficinas/chamada?oficina=<id>`) e Frequência (`/oficinas/frequencia`).
  - **Quem faz o quê**: o `social` cadastra oficinas, vincula professores (`ofi_oficinas_professores`) e inscreve alunos. O módulo `oficinas` é a permissão do **professor**: só vê Chamada e Frequência das oficinas em que está vinculado (filtro em `OficinasService` via `professorDe()`/`garantirAcesso()`). Quem tem `social` vê todas.
  - `ofi_inscricoes`: aluno é criança (`crianca_id`) **ou** adulto (`pessoa_id`), exatamente um. `data_fim` preenchida = saiu. No máximo uma inscrição ativa por aluno e oficina (garantido na API). Remover inscrição sem chamada apaga; com histórico, só encerra (`encerrarInscricoes` em `oficinas/inscricoes.ts`, também usado pelo cadastro de criança via `sincronizarInscricoes`).
  - `ofi_aulas` (uma por oficina e data) + `ofi_presencas`. A chamada lista os inscritos ativos na data; salvar é upsert (reabrir a data permite corrigir); não aceita data futura. Frequência: % = presenças / (presenças + faltas) e alerta a partir de 3 faltas seguidas.
- `eventos` — registro do que foi vendido em eventos (ex.: venda de espetinhos), tabelas `eve_*`, backend em `back/src/eventos/`. Sem pagamento e sem pedido: tudo é somado por evento e produto.
  - **Quem faz o quê**: o `admin` cadastra produtos (nome, valor, comida/bebida, ativo) e eventos e abre/fecha o evento em Configurações > Eventos e Produtos (`/admin/eventos`). O módulo `eventos` é a permissão do **vendedor**: só vê eventos abertos (`/eventos`; se houver um só, entra direto) e registra em `/eventos/:id`. Usuário só com `eventos` cai direto em `/eventos` ao entrar (guard do router).
  - **Cardápio único**: todo produto ativo aparece em todo evento. Tela de venda pensada para celular/tablet, sem digitação: botões Comidas/Bebidas, cartões de produto com −/+, rodapé com total e "Registrar" (abre a conferência antes de gravar).
  - `eve_lancamentos`: cada registro grava uma linha por produto com `valor_unitario` do momento; o resumo (`GET /eventos/:id/resumo`) agrupa por produto. **O vendedor não corrige**; o admin ajusta pelo resumo (−/+ grava linha com quantidade negativa/positiva, `POST /eventos/:id/ajustes`). Registro em evento fechado é recusado (400).
  - Produto já vendido não pode ser excluído (409): desativar.
- `admin` — aparece no menu como **Configurações**: Usuários (`/admin/usuarios`), Cadastros Auxiliares (`/admin/cadastros`: escolas, auxílios, áreas de emprego) e Eventos e Produtos (`/admin/eventos`)

- `financeiro` — extrato bancário importado do OFX da Sicoob, tabelas `fin_*`, backend em `back/src/financeiro/`. **Acesso completo = `admin`** (menu, `meta.modulo: 'admin'` nas rotas e `@RequireModulo('admin')` no controller). **`financeiro_leitura`** = usuário só consulta: vê só Financeiro > Lançamentos (rota com `meta.modulos: ['admin', 'financeiro_leitura']`; se for o único módulo, o guard manda de `/` para `/financeiro`), filtra, busca, exporta o Excel e abre/baixa os arquivos de nota já anexados, mas não anexa nem exclui nota (`podeEditar` na página, `somenteLeitura` no `NotaFiscalDialog`) e não vê Importar e Lançar. No back, só os GETs de consulta (`contas`, `lancamentos`, `lancamentos/resumo`, `lancamentos/:id/notas`, `notas/:notaId/arquivo`) têm `@RequireModulo(...LEITURA)`; o resto continua só `admin`. Menu: Lançamentos (`/financeiro`) e Importar e Lançar (`/financeiro/importar`, `pages/financeiro/ImportarOfxPage.vue`: importação do OFX + lançamentos manuais).
  - **Filtros dos lançamentos** (todos no servidor, no mesmo `filtro()` de `financeiro.service.ts`, então lista e totais de `GET /financeiro/lancamentos/resumo` sempre batem): período (este mês, mês anterior, mês, dia, intervalo ou "Todo o período", que não manda `inicio`/`fim`), entradas/saídas, busca (nome, histórico, documento ou valor: `valorDaBusca()` lê "852,52" como valor exato e "852" como 852,00–852,99, sem sinal) e, no `components/FiltrosLancamentosDialog.vue` ("Mais filtros"): conta (`TODAS_CONTAS`, "Manual" ou uma conta do banco), nota fiscal (`nota=com|sem`; "sem" = só saídas sem anexo), documento (`documento`, contém), faixa de valor (`valor_min`/`valor_max`, contra o valor absoluto), esconder valores (`excluir_valores` separado por vírgula, **com sinal**: `30` esconde só entradas de 30,00, `-30` só saídas) e esconder textos (`excluir_textos` separado por `|`). Filtros ativos aparecem como chips removíveis com "Limpar filtros"; ficam salvos em `localStorage['financeiro.filtros']` (menos a busca). Helpers em `utils/filtros-financeiro.js`. Loading: skeleton na primeira carga e barra fina + opacidade nas recargas (sem o overlay do DataTable).
  - **Exportar Excel** (botão verde na barra): `utils/exportar-lancamentos.js` gera o `.xlsx` com `exceljs` a partir da lista já filtrada (todas as páginas), com totais e uma aba "Filtros". O `exceljs` é importado só no clique (`import()` dinâmico) e fica fora do precache do PWA (`globIgnores` no `vite.config.ts`).
  - **Importação**: o arquivo vai duas vezes, sem guardar em disco (multer `memoryStorage`): `POST /financeiro/importacoes/previa` só analisa e `POST /financeiro/importacoes` grava. Parser próprio em `financeiro/ofx.ts` (OFX 1.x SGML, Windows-1252). Exportar no internet banking como "OFX (Money 2000 em diante)" sem as opções extras.
  - **FITID da Sicoob = data + valor em centavos + sequência do dia**: repete entre entrada e saída do mesmo valor, por isso a chave é `UNIQUE (conta_id, fitid, valor)` com `ON CONFLICT DO NOTHING`, e movimentos do dia de hoje são ignorados (a sequência do dia pode mudar). `fin_contas` é criada na primeira importação da conta. Excluir uma importação apaga seus lançamentos (cascade). Os movimentos do dia de hoje continuam fora de propósito (decisão do usuário: não importar o dia corrente como provisório).
  - **Lançamentos manuais** (ex.: pago/recebido em dinheiro): `fin_lancamentos.origem = 'manual'`, sem `importacao_id`/`fitid`; `conta_id NULL` = sem conta do banco (ou uma conta de `fin_contas`); na tela isso aparece como **"Manual"**, nunca "Dinheiro"; `usuario_id` = quem lançou. Criados, editados e excluídos **só na tela Importar e Lançar** (`components/LancamentoManualFormDialog.vue`; `GET /financeiro/lancamentos/manuais`, `POST /financeiro/lancamentos`, `PUT|DELETE /financeiro/lancamentos/:id`, recusam lançamentos `ofx`). Data futura é recusada. Na tela de Lançamentos aparecem junto com os do banco, com a etiqueta "Manual", e o filtro de conta tem a opção `conta_id=manual` (`origem = 'manual'`, todos os manuais). Saída manual com nota anexada não pode virar entrada (400).
  - **Nota fiscal das saídas**: só lançamentos com `valor < 0` aceitam anexo (400 nas entradas). Uma nota pode ter **vários arquivos** (folhas), até `MAX_NOTAS_POR_LANCAMENTO` (20): tabela `fin_lancamentos_notas` (`lancamento_id`, `arquivo`, `nome`, `mime_type`, cascade ao apagar o lançamento), arquivo em `<UPLOADS_DIR>/notas-fiscais/<uuid>.<ext>` (JPG/PNG/WEBP/PDF até 10 MB cada). A lista de lançamentos devolve `qtd_notas`. Rotas `GET|POST /financeiro/lancamentos/:id/notas`, `GET /financeiro/notas/:notaId/arquivo` e `DELETE /financeiro/notas/:notaId`. **O front envia um arquivo por requisição, em sequência** (o nginx de produção limita o corpo em 12 MB, `client_max_body_size` em `/etc/nginx/sites-available/oficina`), e trata 413 com mensagem própria. Na tela, coluna "Nota" (clipe para anexar, com seleção múltipla; ícone de arquivo com a quantidade para abrir o `components/NotaFiscalDialog.vue`, que navega entre os arquivos com prévia, adicionar, baixar e excluir um por um). Excluir uma importação apaga também os arquivos das notas dos seus lançamentos (`removeImportacao`).
  - Arquivos `.ofx` têm dados bancários e de doadores: `*.ofx` está no `.gitignore` da raiz.

O módulo `familias` foi removido do front e do back, e suas tabelas não existem mais no schema.

Os módulos `esportes`/`artes` do frontend legado foram removidos (front, back e tabelas); a chamada de frequência hoje é a do módulo `oficinas`.

### Permissões

Cada usuário pode ter acesso a **múltiplos módulos** (não é mais um único `modulo` por usuário). Isso é modelado por uma tabela de junção `sis_usuarios_modulos` (`usuario_id`, `modulo`), populada/gerenciada via o módulo admin. O JWT carrega `modulos: string[]` (não mais `modulo: string`).

- Backend: `back/src/auth/jwt.guard.ts` (`RequireModulo(...modulos)` checa se há interseção entre os módulos exigidos pela rota e `request.user.modulos`), `back/src/auth/auth.service.ts` (login monta `modulos` via join com `sis_usuarios_modulos`).
- Frontend: `front/src/stores/auth.store.ts` expõe `hasModulo(modulo)`; o menu lateral (`AppShell.vue`) e o router guard filtram/bloqueiam rotas com base nisso.
- SQL em `back/sql/000_schema_base.sql` — arquivo único com o schema completo atual + usuário admin inicial (sem framework de migration, rodado manualmente via psql).
- **Prefixo obrigatório nas tabelas por módulo**: `sis_` (usuários/permissões, compartilhadas), `soc_` (social), `rou_` (roupas), `ofi_` (oficinas), `eve_` (eventos), `fin_` (financeiro). Tabelas de um módulo admin próprio usariam `adm_`. Sem repetir o módulo no restante do nome (`soc_pessoas`, não `soc_pessoas_social`).
- Módulo negado pelo guard responde **403** (`ForbiddenException`); 401 fica só para token ausente/inválido (o interceptor do front desloga no 401).

O usuário faz login e vê no menu lateral apenas os módulos aos quais tem acesso.

## Estrutura de arquivos relevante (`front`)

```
front/src/
  config/modulos.js          ← cores, ícones e labels por módulo (roupas/social/oficinas/eventos/financeiro/admin)
  utils/social.js            ← opções e labels do cadastro social (estado civil, faixas de renda, tipos de documento)
  config/icon-map.js         ← referência mdi → pi (PrimeIcons)
  layouts/AppShell.vue        ← layout único responsivo: sidebar fixa (desktop) / Drawer overlay (mobile), Toast + ConfirmDialog globais
  pages/InicioPage.vue        ← página inicial (números, atalhos, favoritos)
  pages/roupas/               ← módulo de roupas (movimentações + indicadores)
  pages/social/               ← módulo social (pessoas, ficha, crianças, visitas)
  pages/oficinas/             ← oficinas, detalhe com inscritos, chamada, frequência
  pages/eventos/              ← venda no evento (lista de abertos + tela de registro)
  pages/financeiro/           ← lançamentos do extrato + importação do OFX (só admin)
  pages/admin/                ← Configurações (usuários, cadastros auxiliares, eventos e produtos)
  components/                 ← dialogs reutilizáveis + IconButton.vue
  api/                        ← um arquivo .ts por domínio (pessoas, criancas, social, oficinas, roupas, eventos, financeiro, admin) + index.ts (axios + interceptors)
  router/index.ts             ← guard via auth.store (`meta.modulo` exige um módulo; `meta.modulos` aceita qualquer um da lista) + rotas aninhadas sob AppShell
  stores/auth.store.ts        ← token JWT + user (modulos: string[], nome, id, login)
  composables/useNotify.ts    ← wrapper de useToast()

back/src/
  database/database.service.ts  ← query(), queryOne() e withTransaction() — raw SQL, sem ORM
  social/                        ← pessoas (ficha + pendências), crianças, documentos (multer), visitas e cadastros auxiliares (@RequireModulo('social'))
  oficinas/                      ← oficinas, professores, inscrições, chamada e frequência (social gerencia; `oficinas` = professor)
  roupas/                        ← movimentações do brechó (crédito + regras de venda)
  financeiro/                    ← importação do OFX (ofx.ts) e consulta de lançamentos (só `admin`)
  eventos/                       ← produtos, eventos, registro de vendas e ajustes (admin gerencia; `eventos` = vendedor)
  admin/                         ← CRUD de usuários/permissões
  auth/                          ← login JWT com modulos: string[]

back/sql/                        ← 000_schema_base.sql = schema completo atual (tabelas com prefixo sis_/soc_/rou_/ofi_/eve_/fin_) + seed do admin
back/uploads/                    ← arquivos enviados (documentos das pessoas), fora do git
```

## Backend

- Raw SQL em todos os serviços via `this.db.query()`, `this.db.queryOne()` e `this.db.withTransaction()` (para operações que tocam mais de uma tabela, como CRUD de usuário + `sis_usuarios_modulos`)
- IDs são UUID (PostgreSQL)
- Autenticação via `@RequireModulo('nome_do_modulo')` nos controllers — restringe acesso checando se o módulo exigido está presente no array `modulos` do usuário (JWT)
- Variáveis de ambiente: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `JWT_SECRET`, `UPLOADS_DIR` (opcional, padrão `<cwd>/uploads`)
- **Sempre criar DTOs para toda entrada de dados** (create, update, query params), usando `class-validator` para validação (`@IsString()`, `@IsNotEmpty()`, `@IsOptional()`, `@IsArray()`, etc.)
- **Não há framework de migration** — o `000_schema_base.sql` deve sempre refletir o schema atual e conter **somente `CREATE TABLE`** (mais o seed do admin): nunca `ALTER TABLE`, `INSERT` de dados auxiliares nem scripts de migração nele. Mudanças de schema são incorporadas direto no `CREATE TABLE` (reordenando seções se uma FK exigir), e os comandos para atualizar um banco já existente (`ALTER TABLE` etc.) são **enviados ao usuário no chat**, que os aplica manualmente via psql

## Layout responsivo e PWA (`front`)

Layout único responsivo (não há mais dois shells separados por breakpoint como no frontend legado):

- **Sidebar fixa** em telas largas (`AppShell.vue`), sempre visível, com navegação filtrada por `auth.hasModulo(...)`.
- **Telas estreitas**: sidebar vira um `Drawer` (overlay) acionado por botão hambúrguer numa topbar fina. Não há bottom navigation.
- Todas as páginas são router-driven — não existem mais páginas "Desktop\*.vue" com navegação interna via `ref` fora do vue-router.

### Versão

A versão exibida no rodapé do menu lateral vem do campo `version` do `front/package.json` (injetada no build como `__APP_VERSION__` via `vite.config.ts`). Para lançar uma nova versão, basta alterar esse campo.

### PWA

Configurado via `vite-plugin-pwa` no `vite.config.ts`. Service worker com `autoUpdate` e cache de API via `NetworkFirst`.

## Performance do frontend

- **Nunca adicionar dependências de backend no `package.json` do frontend** — bibliotecas como `sharp`, `fs-extra`, etc. não pertencem ao frontend.
- **Rotas do router já usam lazy loading** — manter o padrão `() => import(...)` em todas as rotas. Nunca importar páginas estaticamente no router.

## Como rodar

```bash
# Backend (porta 3000)
cd back && npm run start:dev

# Frontend (PrimeVue)
cd front && npm run dev
```
