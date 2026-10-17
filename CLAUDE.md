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
- **Nunca usar a prop `text` do `Button`** para botões de ação com label (botão sem borda/preenchimento pareceria um link). Esses usam `severity` + opcionalmente a classe `btn-soft` (ver regra de cores abaixo). Exceção: botões só-ícone (fechar, voltar, editar/excluir em linha, hambúrguer) usam o componente `components/IconButton.vue`, que força `:text="true"` internamente — ícone solto, sem fundo/borda/círculo ao redor. O `aria-label` do `IconButton` também vira tooltip (`v-tooltip.top`, diretiva registrada globalmente em `main.ts`) — sempre passar `aria-label` em botões de ação.
- **Cor do botão = tipo da ação; intensidade = importância:**
  - Verde (`severity="success"`): grava — inserir/alterar (Nova Doação, Cadastrar, Salvar, Registrar, Confirmar, Revisar, Editar).
  - Azul (sem `severity`, primary da marca): consulta — relatórios, filtros, buscar, entrar.
  - Vermelho (`severity="danger"`): excluir.
  - Cinza (`severity="secondary"`): neutro — Cancelar, Fechar, Voltar.
  - **Sólido** = ação principal da tela/diálogo (normalmente uma só). **Suave** (classe `btn-soft`, definida em `style.css`: fundo claro + texto escuro da mesma cor) = ações secundárias. Nunca usar `outlined` em botões com label nem `warn`/`info`/`help` como cor de ação.
  - Botão de filtro: sempre `btn-soft` azul (o label já mostra o período ativo).
  - Confirmação de exclusão: `acceptProps: { severity: 'danger' }`, `rejectProps: { severity: 'secondary', class: 'btn-soft' }`.
- **Campos de formulário sempre com floating label**, nunca label separado acima do campo. Padrão: `<FloatLabel variant="on"><InputText id="x" name="x" fluid /><label for="x">Label</label></FloatLabel>`.
- **Validação de formulário via `@primevue/forms` + `zod`** — `<Form :resolver="zodResolver(schema)" @submit="...">`, erros exibidos com `<Message v-if="$form.campo?.invalid">`.
- **Barra de listagem via `components/ListToolbar.vue`**: `v-model:search` + `search-placeholder`, slot `#filters` (botão de filtro, fica ao lado da busca e vira só ícone em telas ≤640px) e slot `#actions` (botões de criar; no mobile ocupam a largura toda numa linha abaixo).
- **Datas exibidas sempre via `formatDate()` de `src/utils/date.js`** (formato `dd/mm/aaaa`), nunca `toLocaleDateString` direto nem helper local.
- **Altura dos campos** vem do preset em `main.ts` (`formField.paddingY: 0.5rem`, ~40px, igual aos botões) — não sobrescrever por tela.
- **Confirmação de exclusão via `useConfirm()`** (PrimeVue `ConfirmationService`), nunca dialog customizado — `confirm.require({ message, header, icon, acceptProps, rejectProps, accept })`.
- **Notificações via `useNotify()`** (`src/composables/useNotify.ts`, wrapper sobre `useToast()`), chamado como `notify(mensagem, tipo)`.
- **Gráficos via `primevue/chart`** (Chart.js). Cores de série fixas por categoria: roupas `#2a78d6`, calçados `#eb6834`, acessórios `#1baf7a`.
- Ícones usam PrimeIcons (`pi pi-*`). Mapeamento de referência de ícones antigos (mdi) em `src/config/icon-map.js`.

## Como o projeto funciona

Sistema de gestão para uma instituição social.

- **`front`** (Vue 3 + PrimeVue 4.5.4) — único frontend do projeto. Um frontend legado em Vuetify (`old_front`) existiu, mas foi removido do repositório; se precisar consultar seu código, ver histórico do git antes desta remoção.

Backend (`back/`) é consumido pelo `front`.

### Módulos

`front` tem 4 módulos:

- `social` — cadastro de pessoas/beneficiários (ficha completa) e acompanhamento social. Menu: Pessoas (`/social/pessoas`, ficha em `/social/pessoas/:id` com abas Ficha/Documentos/Visitas/Brechó), Visitas (`/social/visitas`) e Oficinas (`/social/oficinas`). Tabelas `soc_pessoas` (dados pessoais, escola, trabalho, `credito_brecho`; booleanos NULL = pergunta não respondida), `soc_pessoas_responsaveis` (**filhos também são pessoas** em `soc_pessoas`; esta tabela N:N liga filho → responsável, permitindo mãe e pai; o form do responsável gera uma linha por `qtd_filhos`, cada uma cria/atualiza/vincula a pessoa do filho, e desvincular apaga o filho só se ele ficou sem responsável e sem histórico próprio — `apagarDependentesSoltos`; não há regras separadas para filhos), `soc_oficinas` + `soc_pessoas_oficinas`, `soc_auxilios` + `soc_pessoas_auxilios`, `soc_areas_emprego`, `soc_escolas` (as três últimas são listas de opções com criação inline via `CadastroItemFormDialog.vue` / `POST /social/cadastros/:tipo`, que devolve o item existente se o nome já existir), `soc_documentos` e `soc_visitas`. **Só o módulo social cadastra/edita pessoas**; o `GET /social/pessoas` (lista) também é liberado para `roupas`.
  - **Documentos**: upload via multer (`FileInterceptor` em `social/documentos.controller.ts`), salvos em `<UPLOADS_DIR>/pessoas/<pessoa_id>/<uuid>.<ext>` (padrão `back/uploads/`, fora do git), PDF/JPG/PNG/WEBP até 10 MB. O front envia `tipo` **antes** do arquivo no `FormData` (validado no `fileFilter`). Download só autenticado (`GET /social/documentos/:id/arquivo`), nunca servir a pasta como estática.
  - **Cadastro completo** = `pendenciasCadastro()` em `social/pessoas.service.ts` (lista vazia), incluindo documentos `rg_cpf` e `comprovante_residencia`. O `GET /social/pessoas/:id` já devolve `pendencias`.
- `roupas` — brechó (tabela `rou_movimentacoes`, pessoas vêm de `soc_pessoas`). Menu: Dashboard (`/roupas`, KPIs + gráficos calculados no front a partir de `roupasApi.list()`/`pessoasApi.list()`) e Movimentações (`/roupas/movimentacoes`; registro e edição via `components/MovimentacaoFormDialog.vue`, que não cadastra pessoa). **Venda é o padrão**; doação é exceção, sem valor e sujeita só ao limite de 1 retirada por mês.
  - **Crédito**: `soc_pessoas.credito_brecho` é liberado a cada ida (não acumula). Na venda, `valor` = total das peças, `credito_usado` = min(valor, crédito) gravado na movimentação; a pagar = `valor - credito_usado`. Nunca bloqueia por passar do crédito.
  - **Regras da venda** (só aviso, **nunca bloqueiam**: o back grava sempre; o front consulta `GET /roupas/pessoa/:id/elegibilidade` com a data da movimentação, mostra o aviso e pede confirmação via `useConfirm()` antes de seguir): no máximo 1 retirada (venda **ou doação**) por mês do calendário, valendo para os dois tipos; só na venda, da 2ª venda em diante (contando só vendas a partir de `DATA_INICIO_REGRAS` em `roupas.service.ts`) exige cadastro completo. A primeira venda na regra nova é liberada com aviso das pendências. A elegibilidade também devolve `ultima_retirada` (venda ou doação) e é liberada para o módulo `social`, que a mostra na lista de Pessoas ao clicar numa linha.
- `admin` — painel administrativo com relatórios consolidados (roupas) e gestão de usuários/permissões
- `financeiro` — lançamentos de entrada/saída com categorias cadastráveis (tabelas `fin_categorias`, `fin_lancamentos`), sem vínculo com pessoas. **Não há mais integração com roupas** (vendas não geram lançamento).

O módulo `familias` foi removido do front e do back, e suas tabelas não existem mais no schema.

Os módulos `esportes`/`artes` (chamadas de frequência) existiam no frontend legado (removido) e **não foram portados** para o `front`. Suas tabelas foram removidas do schema; o código `back/src/atividades/` ainda existe, mas não funciona sem as tabelas e deve ser removido.

### Permissões

Cada usuário pode ter acesso a **múltiplos módulos** (não é mais um único `modulo` por usuário). Isso é modelado por uma tabela de junção `sis_usuarios_modulos` (`usuario_id`, `modulo`), populada/gerenciada via o módulo admin. O JWT carrega `modulos: string[]` (não mais `modulo: string`).

- Backend: `back/src/auth/jwt.guard.ts` (`RequireModulo(...modulos)` checa se há interseção entre os módulos exigidos pela rota e `request.user.modulos`), `back/src/auth/auth.service.ts` (login monta `modulos` via join com `sis_usuarios_modulos`).
- Frontend: `front/src/stores/auth.store.ts` expõe `hasModulo(modulo)`; o menu lateral (`AppShell.vue`) e o router guard filtram/bloqueiam rotas com base nisso.
- SQL em `back/sql/000_schema_base.sql` — arquivo único com o schema completo atual + usuário admin inicial (sem framework de migration, rodado manualmente via psql).
- **Prefixo obrigatório nas tabelas por módulo**: `sis_` (usuários/permissões, compartilhadas), `soc_` (social), `rou_` (roupas), `fin_` (financeiro). Tabelas de um módulo admin próprio usariam `adm_`. Sem repetir o módulo no restante do nome (`soc_pessoas`, não `soc_pessoas_social`).
- Módulo negado pelo guard responde **403** (`ForbiddenException`); 401 fica só para token ausente/inválido (o interceptor do front desloga no 401).

O usuário faz login e vê no menu lateral apenas os módulos aos quais tem acesso.

## Estrutura de arquivos relevante (`front`)

```
front/src/
  config/modulos.js          ← cores, ícones e labels por módulo (roupas/social/admin/financeiro)
  utils/social.js            ← opções e labels do cadastro social (estado civil, faixas de renda, tipos de documento)
  config/icon-map.js         ← referência mdi → pi (PrimeIcons)
  layouts/AppShell.vue        ← layout único responsivo: sidebar fixa (desktop) / Drawer overlay (mobile), Toast + ConfirmDialog globais
  pages/roupas/               ← módulo de roupas (dashboard + movimentações)
  pages/social/               ← módulo social (pessoas, ficha, visitas, oficinas)
  pages/admin/                ← módulo admin (gestão de usuários e permissões)
  pages/financeiro/           ← módulo financeiro (lançar + consultar, categorias cadastráveis inline)
  components/                 ← dialogs reutilizáveis + IconButton.vue
  api/                        ← um arquivo .ts por domínio (pessoas, social, roupas, admin, financeiro) + index.ts (axios + interceptors)
  router/index.ts             ← guard via auth.store + rotas aninhadas sob AppShell
  stores/auth.store.ts        ← token JWT + user (modulos: string[], nome, id, login)
  composables/useNotify.ts    ← wrapper de useToast()

back/src/
  database/database.service.ts  ← query(), queryOne() e withTransaction() — raw SQL, sem ORM
  atividades/                    ← alunos, chamadas, frequências (legado, não consumido pelo front)
  social/                        ← pessoas (ficha + pendências), documentos (multer), visitas, oficinas e cadastros auxiliares (@RequireModulo('social'))
  roupas/                        ← movimentações do brechó (crédito + regras de venda)
  admin/                         ← relatórios consolidados (roupas) e CRUD de usuários/permissões
  financeiro/                    ← CRUD de categorias e lançamentos (@RequireModulo('financeiro'))
  auth/                          ← login JWT com modulos: string[]

back/sql/                        ← 000_schema_base.sql = schema completo atual (tabelas com prefixo sis_/fin_/soc_/rou_) + seed do admin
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
