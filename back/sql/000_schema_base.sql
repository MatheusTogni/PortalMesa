-- Schema completo do banco (reconstruído a partir do código atual do back/, já que o
-- schema anterior à convenção de scripts numerados nunca teve um arquivo correspondente
-- neste diretório — ver CLAUDE.md). Rodar uma vez, do zero, num banco local vazio.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- FAMÍLIAS (módulo `familias`)
-- ============================================================================

CREATE TABLE familias (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- USUÁRIOS / PERMISSÕES (módulo `admin`)
-- ============================================================================

CREATE TABLE usuarios (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        TEXT NOT NULL,
  login       TEXT NOT NULL UNIQUE,
  senha_hash  TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- modulo aceito hoje pela API: 'roupas' | 'familias' | 'admin' | 'financeiro' (back/src/admin/admin.dto.ts)
CREATE TABLE usuarios_modulos (
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  modulo     VARCHAR(30) NOT NULL,
  PRIMARY KEY (usuario_id, modulo)
);

-- ============================================================================
-- ROUPAS (módulo `roupas`)
-- ============================================================================

CREATE TABLE pessoas_roupas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        TEXT NOT NULL,
  telefone    TEXT,
  endereco    TEXT,
  bairro      TEXT,
  qtd_filhos  INTEGER NOT NULL DEFAULT 0,
  familia_id  UUID REFERENCES familias(id) ON DELETE SET NULL, -- coluna legada: nenhuma query atual (back ou front) lê/grava este campo
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE movimentacoes_roupas (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id          UUID NOT NULL REFERENCES pessoas_roupas(id) ON DELETE CASCADE,
  tipo               TEXT NOT NULL DEFAULT 'saida',
  qtd_roupas         INTEGER NOT NULL DEFAULT 0,
  qtd_calcados       INTEGER NOT NULL DEFAULT 0,
  qtd_acessorios     INTEGER NOT NULL DEFAULT 0,
  data_movimentacao  DATE NOT NULL DEFAULT CURRENT_DATE,
  observacoes        TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- FAMÍLIAS — pessoas de acompanhamento (módulo `familias`, tabela própria — não usa pessoas_roupas)
-- ============================================================================

CREATE TABLE pessoas_acompanhamento (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  familia_id      UUID REFERENCES familias(id) ON DELETE SET NULL,
  responsavel_id  UUID REFERENCES pessoas_acompanhamento(id) ON DELETE SET NULL,
  nome            TEXT NOT NULL,
  data_nascimento DATE,
  genero          TEXT,
  documento       TEXT,
  telefone        TEXT,
  nacionalidade   TEXT,
  endereco        TEXT,
  bairro          TEXT,
  ativo           BOOLEAN NOT NULL DEFAULT true,
  observacoes     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ATIVIDADES (legado esportes/artes — backend intacto, não consumido pelo front atual)
-- ============================================================================

CREATE TABLE atividades (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        TEXT NOT NULL,
  modulo      TEXT NOT NULL, -- 'esportes' | 'artes'
  descricao   TEXT,
  local       TEXT,
  horario     TEXT,
  ativo       BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE alunos (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome                  TEXT NOT NULL,
  telefone              TEXT,
  endereco              TEXT,
  bairro                TEXT,
  data_nascimento       DATE,
  responsavel           TEXT,
  telefone_responsavel  TEXT,
  observacoes           TEXT,
  ativo                 BOOLEAN NOT NULL DEFAULT true,
  familia_id            UUID REFERENCES familias(id) ON DELETE SET NULL, -- coluna legada: nenhuma query atual (back ou front) lê/grava este campo
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE alunos_atividades (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id     UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  atividade_id UUID NOT NULL REFERENCES atividades(id) ON DELETE CASCADE,
  ativo        BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (aluno_id, atividade_id)
);

CREATE TABLE chamadas (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atividade_id UUID NOT NULL REFERENCES atividades(id) ON DELETE CASCADE,
  data_aula    DATE NOT NULL,
  observacoes  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE chamadas_frequencia (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chamada_id UUID NOT NULL REFERENCES chamadas(id) ON DELETE CASCADE,
  aluno_id   UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  presente   BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (chamada_id, aluno_id)
);

-- ============================================================================
-- FINANCEIRO (módulo `financeiro`)
-- ============================================================================

CREATE TABLE financeiro_categorias (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE financeiro_lancamentos (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria_id UUID NOT NULL REFERENCES financeiro_categorias(id), -- delete de categoria em uso é bloqueado pela API (ConflictException), por isso sem ON DELETE CASCADE/SET NULL
  tipo         TEXT NOT NULL, -- 'entrada' | 'saida'
  descricao    TEXT NOT NULL,
  valor        NUMERIC(12,2) NOT NULL,
  data         DATE NOT NULL,
  observacoes  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
