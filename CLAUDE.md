# CLAUDE.md — OficinasMesa

## Manutenção deste arquivo

Após cada melhoria ou atualização no projeto, revisar este arquivo e verificar se algo precisa ser atualizado — novas regras, novos módulos, mudanças de arquitetura, novos padrões adotados. Este arquivo deve sempre refletir o estado atual do projeto.

## Regras obrigatórias

- **`new-front` usa TypeScript** (`<script setup>` sem `lang="ts"` mas com arquivos `.ts` em api/stores/router/composables) — decisão específica deste projeto. Não aplicar a regra genérica "nunca TypeScript no frontend" aqui.
- **Composition API com `<script setup>`** em todos os componentes Vue, novos ou editados. Nunca usar Options API (`export default {}`).
- Não criar arquivos de documentação ou README a não ser que o usuário peça explicitamente.
- Não adicionar comentários no código a não ser que o motivo seja não-óbvio.

### Convenções de UI (PrimeVue) — `new-front`

- **Todo `Dialog` precisa de `:draggable="false"`** — PrimeVue Dialog é arrastável por padrão, isso deve ser sempre desabilitado explicitamente.
- **Nunca usar a prop `text` do `Button`** (botão sem borda/preenchimento). Botões de ação usam `severity` + opcionalmente `outlined`. Botões só-ícone (fechar, voltar, editar/excluir em linha) usam o componente `components/IconButton.vue`, que já força `:text="false"` e usa `outlined` por padrão.
- **Campos de formulário sempre com floating label**, nunca label separado acima do campo. Padrão: `<FloatLabel variant="on"><InputText id="x" name="x" fluid /><label for="x">Label</label></FloatLabel>`.
- **Validação de formulário via `@primevue/forms` + `zod`** — `<Form :resolver="zodResolver(schema)" @submit="...">`, erros exibidos com `<Message v-if="$form.campo?.invalid">`.
- **Confirmação de exclusão via `useConfirm()`** (PrimeVue `ConfirmationService`), nunca dialog customizado — `confirm.require({ message, header, icon, acceptProps, rejectProps, accept })`.
- **Notificações via `useNotify()`** (`src/composables/useNotify.ts`, wrapper sobre `useToast()`), chamado como `notify(mensagem, tipo)`.
- Ícones usam PrimeIcons (`pi pi-*`). Mapeamento de referência de ícones antigos (mdi) em `src/config/icon-map.js`.

## Como o projeto funciona

Sistema de gestão para uma instituição social. Há dois frontends no repositório:

- **`new-front`** (Vue 3 + PrimeVue 4.5.4) — frontend atual em desenvolvimento, substituindo o `front/` antigo.
- **`front`** (Vue 3 + Vuetify) — frontend legado, mantido no repositório mas sendo descontinuado. Não desenvolver funcionalidades novas nele.

Backend (`back/`) é compartilhado pelos dois.

### Módulos

`new-front` tem 3 módulos:

- `roupas` — doação de roupas para beneficiários (tabela `pessoas_roupas`, `movimentacoes_roupas`)
- `familias` — cadastro de famílias e vínculo de pessoas de acompanhamento (tabela `pessoas_acompanhamento`, própria desse módulo — não usa `pessoas_roupas`)
- `admin` — painel administrativo com relatórios consolidados (roupas + famílias) e gestão de usuários/permissões

Os módulos `esportes`/`artes` (chamadas de frequência) existiam no `front` legado e **não foram portados** para o `new-front`. O backend (`atividades/`, tabelas relacionadas) continua intacto, apenas não é mais consumido pelo `new-front`.

### Permissões

Cada usuário pode ter acesso a **múltiplos módulos** (não é mais um único `modulo` por usuário). Isso é modelado por uma tabela de junção `usuarios_modulos` (`usuario_id`, `modulo`), populada/gerenciada via o módulo admin. O JWT carrega `modulos: string[]` (não mais `modulo: string`).

- Backend: `back/src/auth/jwt.guard.ts` (`RequireModulo(...modulos)` checa se há interseção entre os módulos exigidos pela rota e `request.user.modulos`), `back/src/auth/auth.service.ts` (login monta `modulos` via join com `usuarios_modulos`).
- Frontend: `new-front/src/stores/auth.store.ts` expõe `hasModulo(modulo)`; o menu lateral (`AppShell.vue`) e o router guard filtram/bloqueiam rotas com base nisso.
- SQL de setup em `back/sql/` (sem framework de migration — scripts numerados rodados manualmente via psql).

O usuário faz login e vê no menu lateral apenas os módulos aos quais tem acesso. Não há mais redirect fixo baseado em um único módulo — o primeiro módulo permitido (ordem de prioridade `roupas > familias > admin`) é usado como destino pós-login.

## Estrutura de arquivos relevante (`new-front`)

```
new-front/src/
  config/modulos.js          ← cores, ícones e labels por módulo (roupas/familias/admin)
  config/icon-map.js         ← referência mdi → pi (PrimeIcons)
  layouts/AppShell.vue        ← layout único responsivo: sidebar fixa (desktop) / Drawer overlay (mobile), Toast + ConfirmDialog globais
  pages/roupas/               ← módulo de roupas
  pages/familias/             ← módulo de famílias
  pages/admin/                ← módulo admin (gestão de usuários e permissões)
  components/                 ← dialogs reutilizáveis + IconButton.vue
  api/                        ← um arquivo .ts por domínio (pessoas, roupas, familias, pessoasAcompanhamento, admin) + index.ts (axios + interceptors)
  router/index.ts             ← guard via auth.store + rotas aninhadas sob AppShell
  stores/auth.store.ts        ← token JWT + user (modulos: string[], nome, id, login)
  composables/useNotify.ts    ← wrapper de useToast()

back/src/
  database/database.service.ts  ← query(), queryOne() e withTransaction() — raw SQL, sem ORM
  atividades/                    ← alunos, chamadas, frequências (legado, não consumido pelo new-front)
  pessoas/                       ← beneficiários do módulo roupas
  roupas/                        ← movimentações de doação
  familias/                      ← famílias e vínculo de membros
  pessoas-acompanhamento/        ← CRUD de pessoas_acompanhamento (@RequireModulo('familias'))
  admin/                         ← relatórios consolidados (roupas+familias) e CRUD de usuários/permissões
  auth/                          ← login JWT com modulos: string[]

back/sql/                        ← scripts SQL numerados, sem framework de migration
```

## Backend

- Raw SQL em todos os serviços via `this.db.query()`, `this.db.queryOne()` e `this.db.withTransaction()` (para operações que tocam mais de uma tabela, como CRUD de usuário + `usuarios_modulos`)
- IDs são UUID (PostgreSQL)
- Autenticação via `@RequireModulo('nome_do_modulo')` nos controllers — restringe acesso checando se o módulo exigido está presente no array `modulos` do usuário (JWT)
- Variáveis de ambiente: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `JWT_SECRET`
- **Sempre criar DTOs para toda entrada de dados** (create, update, query params), usando `class-validator` para validação (`@IsString()`, `@IsNotEmpty()`, `@IsOptional()`, `@IsArray()`, etc.)
- **Não há framework de migration** — alterações de schema vão em `back/sql/NNN_descricao.sql`, script numerado rodado manualmente

## Layout responsivo e PWA (`new-front`)

Layout único responsivo (não há mais dois shells separados por breakpoint como no `front` legado):

- **Sidebar fixa** em telas largas (`AppShell.vue`), sempre visível, com navegação filtrada por `auth.hasModulo(...)`.
- **Telas estreitas**: sidebar vira um `Drawer` (overlay) acionado por botão hambúrguer numa topbar fina. Não há bottom navigation.
- Todas as páginas são router-driven — não existem mais páginas "Desktop\*.vue" com navegação interna via `ref` fora do vue-router.

### PWA

Configurado via `vite-plugin-pwa` no `vite.config.ts`. Manifest e ícones portados do `front` legado (`public/icons/`, `public/favicon.ico`). Service worker com `autoUpdate` e cache de API via `NetworkFirst`.

## Performance do frontend

- **Nunca adicionar dependências de backend no `package.json` do frontend** — bibliotecas como `sharp`, `fs-extra`, etc. não pertencem ao frontend.
- **Rotas do router já usam lazy loading** — manter o padrão `() => import(...)` em todas as rotas. Nunca importar páginas estaticamente no router.

## Como rodar

```bash
# Backend (porta 3000)
cd back && npm run start:dev

# Frontend novo (PrimeVue)
cd new-front && npm run dev

# Frontend legado (Vuetify, em descontinuação)
cd front && npm run dev
```
