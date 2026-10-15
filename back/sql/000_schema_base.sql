-- Schema completo do banco. Rodar uma vez, do zero, num banco vazio.
-- Prefixos por módulo: sis_ (sistema/usuários), rou_ (roupas), fin_ (financeiro).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- SISTEMA — usuários e permissões (gerenciados pelo módulo `admin`)
-- ============================================================================

CREATE TABLE sis_usuarios (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        TEXT NOT NULL,
  login       TEXT NOT NULL UNIQUE,
  senha_hash  TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- modulo aceito hoje pela API: 'roupas' | 'admin' | 'financeiro' (back/src/admin/admin.dto.ts)
CREATE TABLE sis_usuarios_modulos (
  usuario_id UUID NOT NULL REFERENCES sis_usuarios(id) ON DELETE CASCADE,
  modulo     VARCHAR(30) NOT NULL,
  PRIMARY KEY (usuario_id, modulo)
);

-- ============================================================================
-- ROUPAS (módulo `roupas`)
-- ============================================================================

CREATE TABLE rou_pessoas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        TEXT NOT NULL,
  telefone    TEXT,
  endereco    TEXT,
  bairro      TEXT,
  qtd_filhos  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE rou_movimentacoes (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id          UUID NOT NULL REFERENCES rou_pessoas(id) ON DELETE CASCADE,
  tipo               TEXT NOT NULL DEFAULT 'doacao' CHECK (tipo IN ('doacao', 'venda')),
  qtd_roupas         INTEGER NOT NULL DEFAULT 0,
  qtd_calcados       INTEGER NOT NULL DEFAULT 0,
  qtd_acessorios     INTEGER NOT NULL DEFAULT 0,
  data_movimentacao  DATE NOT NULL DEFAULT CURRENT_DATE,
  observacoes        TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- FINANCEIRO (módulo `financeiro`)
-- ============================================================================

CREATE TABLE fin_categorias (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE fin_lancamentos (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria_id UUID NOT NULL REFERENCES fin_categorias(id), -- delete de categoria em uso é bloqueado pela API (ConflictException), por isso sem ON DELETE CASCADE/SET NULL
  tipo         TEXT NOT NULL, -- 'entrada' | 'saida'
  descricao    TEXT NOT NULL,
  valor        NUMERIC(12,2) NOT NULL,
  data         DATE NOT NULL,
  observacoes  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- USUÁRIO INICIAL — acesso a todos os módulos, para o primeiro login.
-- Troque a senha antes de rodar, ou pela UI (admin > usuários) depois.
-- ============================================================================

WITH novo_usuario AS (
  INSERT INTO sis_usuarios (nome, login, senha_hash)
  VALUES ('Administrador', 'admin', crypt('admin123', gen_salt('bf', 10)))
  RETURNING id
)
INSERT INTO sis_usuarios_modulos (usuario_id, modulo)
SELECT id, modulo
FROM novo_usuario, unnest(ARRAY['roupas', 'admin', 'financeiro']) AS modulo;
