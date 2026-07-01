# CLAUDE.md — OficinasMesa

## Manutenção deste arquivo

Após cada melhoria ou atualização no projeto, revisar este arquivo e verificar se algo precisa ser atualizado — novas regras, novos módulos, mudanças de arquitetura, novos padrões adotados. Este arquivo deve sempre refletir o estado atual do projeto.

## Regras obrigatórias

- **Nunca usar `lang="ts"` em componentes Vue.** Sempre `<script setup>` simples.
- **Nunca usar TypeScript no frontend.** Sem anotações de tipo, sem `type`, sem `interface`, sem generics. Usar `defineProps({})` com objeto simples.
- **Composition API com `<script setup>`** em todos os componentes Vue, novos ou editados. Nunca usar Options API (`export default {}`).
- Não criar arquivos de documentação ou README a não ser que o usuário peça explicitamente.
- Não adicionar comentários no código a não ser que o motivo seja não-óbvio.

## Como o projeto funciona

Sistema de gestão para uma instituição social com 5 módulos, controlados pelo campo `modulo` do usuário no banco:

- `roupas` — doação de roupas para beneficiários (lógica diferente dos outros)
- `esportes` — chamadas de frequência para modalidades esportivas
- `artes` — chamadas de frequência para técnicas de artes
- `familias` — cadastro de famílias e vínculo de pessoas de acompanhamento (tabela `pessoas_acompanhamento`, própria desse módulo — não usa `pessoas_roupas` nem `alunos`)
- `admin` — painel administrativo com relatórios consolidados de todos os módulos (cor vermelha `#F44336`)

O usuário faz login e é redirecionado automaticamente para o módulo que lhe pertence. Não há troca de módulo em runtime.

## Estrutura de arquivos relevante

```
front/src/
  config/modulos.js          ← cores, ícones e labels por módulo (fonte da verdade)
  pages/atividades/           ← páginas unificadas para esportes e artes
  pages/roupas/               ← módulo de roupas (separado, lógica diferente)
  pages/familias/             ← módulo de famílias
  pages/admin/                ← módulo admin (DesktopAdminPage.vue + AdminPage.vue)
  components/                 ← dialogs reutilizáveis entre módulos
  api/                        ← um arquivo .ts por módulo (pessoas, roupas, atividades, familias, admin)
  router/index.ts             ← guard JWT + redirect por módulo
  stores/auth.store.ts        ← token JWT + user (modulo, nome, id)

back/src/
  database/database.service.ts  ← query() e queryOne() — raw SQL, sem ORM
  atividades/                    ← alunos, chamadas, frequências, vínculos
  pessoas/                       ← beneficiários do módulo roupas
  roupas/                        ← movimentações de doação
  familias/                      ← famílias e vínculo de membros
  pessoas-acompanhamento/        ← CRUD de pessoas_acompanhamento, usado só a partir do módulo famílias (@RequireModulo('familias'))
  admin/                         ← relatórios consolidados (somente leitura)
  auth/                          ← login JWT
```

## Padrão das páginas de atividades

Esportes e artes compartilham os mesmos 6 componentes em `pages/atividades/`. A cor, ícone e labels vêm de `config/modulos.js` lido via `computed(() => modulosConfig[modulo.value])`. O `modulo` é sempre lido do `localStorage`.

Para adicionar um novo módulo do tipo atividades:
1. Adicionar entrada em `config/modulos.js`
2. Adicionar rotas em `router/index.ts` apontando para os componentes de `pages/atividades/`
3. Adicionar o nome em `modulosComChamadas` no router

## Backend

- Raw SQL em todos os serviços via `this.db.query()` e `this.db.queryOne()`
- IDs são UUID (PostgreSQL)
- Autenticação via `@RequireModulo('nome_do_modulo')` nos controllers — o decorator está em `auth/jwt.guard.ts` e restringe o acesso por módulo do usuário no JWT
- Variáveis de ambiente: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `JWT_SECRET`
- **Sempre criar DTOs para toda entrada de dados** (create, update, query params), usando `class-validator` para validação (`@IsString()`, `@IsNotEmpty()`, `@IsOptional()`, etc.).

## Layout responsivo e PWA

O app funciona como PWA instalável (modo standalone, orientação portrait) e tem dois layouts completamente diferentes dependendo do tamanho da tela.

### Breakpoint

Usa `lgAndUp` do Vuetify (`lg` = 1145px). Abaixo disso é mobile, acima é desktop. Esse valor vem de `useDisplay()` no `App.vue` e controla toda a lógica de renderização.

### Desktop (≥ 1145px)

- Renderiza o Desktop*.vue do módulo do usuário diretamente no `<v-main>`: `DesktopPage.vue` (roupas), `DesktopFamiliasPage.vue` (familias), `DesktopAdminPage.vue` (admin), `DesktopAtividadesPage.vue` (esportes/artes)
- Layout sidebar (240px fixo) + main content
- Sidebar tem logo, badge do módulo, ações, filtros e lista de atividades
- Main tem topbar com título/subtítulo, stat cards em grid, e grid de registros
- App bar e bottom navigation ficam **ocultos** no desktop
- Todas as operações (formulários, relatórios, detalhes) são dialogs dentro da página desktop

### Mobile (< 1145px)

- Renderiza via `<router-view>` — cada rota aponta para uma página mobile específica
- `<v-app-bar>` aparece no topo com título do módulo e botão de logout
- `<v-bottom-navigation>` aparece no rodapé com abas por módulo:
  - **Roupas**: Roupas / Pessoas / Movimentações
  - **Esportes**: Chamadas / Alunos / Esportes
  - **Artes**: Chamadas / Alunos / Técnicas
  - **Famílias**: Famílias / Ver Todas
  - **Admin**: Painel (aba única)
- Páginas mobile usam `padding-bottom: 96px` para não ficarem cobertas pela bottom navigation
- Páginas de lista (`*-lista`) e detalhe (`/pessoas/:id`) são sub-páginas: escondem as abas, mostram app bar com botão voltar e título da sub-página

### Páginas de detalhe/sub-página

`isDetailPage` = rota começa com `/pessoas/` e tem `params.id`
`isSubPage` = isDetailPage OU rota é `/pessoas-lista`, `/esportes-lista`, `/esportes-alunos-lista`, `/artes-lista`, `/artes-alunos-lista`

Quando é sub-página: app bar mostra título específico (ex: "Modalidades", "Lista de Alunos"). Quando é detalhe: mostra botão voltar.

### Ao criar funcionalidade nova

Sempre criar **as duas versões**:
1. **Desktop**: dentro do componente `Desktop*.vue` correspondente (dialog ou seção nova na sidebar/main)
2. **Mobile**: nova página em `pages/atividades/` ou `pages/roupas/`, registrada no router, com aba ou card de acesso na página principal do módulo

Se a funcionalidade nova usar uma sub-página no mobile, atualizar `isSubPage` e `subPageTitle` no `App.vue`.

### PWA

Configurado via `vite-plugin-pwa` no `vite.config.mts`. Manifest gerado automaticamente no build. Service worker com `autoUpdate` e cache de API via `NetworkFirst`. Ícones em `public/icons/`.

## Performance do frontend

- **Dialogs em páginas Desktop sempre com `defineAsyncComponent`** — nunca usar `import` estático para dialogs nos arquivos `Desktop*.vue`. O padrão correto é:
  ```js
  const MeuDialog = defineAsyncComponent(() => import('@/components/MeuDialog.vue'))
  ```
  Assim o bundle do dialog só carrega quando o usuário abre o dialog pela primeira vez.

- **Nunca adicionar dependências de backend no `package.json` do frontend** — bibliotecas como `sharp`, `fs-extra`, etc. não pertencem ao frontend e inflam o `node_modules` sem nenhum benefício.

- **Rotas do router já usam lazy loading** — manter o padrão `() => import(...)` em todas as rotas. Nunca importar páginas estaticamente no router.

## Como rodar

```bash
# Backend (porta 3000)
cd back && npm run start:dev

# Frontend (porta 5173)
cd front && npm run dev
```
