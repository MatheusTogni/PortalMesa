-- =============================================================
-- Redime — Script de criação do banco de dados
-- PostgreSQL 14+
-- Execute: psql -U <usuario> -d <banco> -f schema.sql
-- =============================================================

-- Extensão para geração de UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------------------------------------------
-- Tabela: usuarios
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nome        VARCHAR(150) NOT NULL,
  email       VARCHAR(255) NOT NULL UNIQUE,
  senha_hash  TEXT        NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- Tabela: pessoas
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pessoas (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       VARCHAR(150) NOT NULL,
  telefone   VARCHAR(20),
  endereco   VARCHAR(255),
  bairro     VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pessoas_nome ON pessoas (nome);

-- -------------------------------------------------------------
-- Tabela: movimentacoes_roupas
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS movimentacoes_roupas (
  id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id          UUID        NOT NULL REFERENCES pessoas (id) ON DELETE CASCADE,
  tipo               VARCHAR(10) NOT NULL CHECK (tipo IN ('entrada', 'saida')),
  qtd_roupas         INTEGER     NOT NULL DEFAULT 0 CHECK (qtd_roupas >= 0),
  qtd_calcados       INTEGER     NOT NULL DEFAULT 0 CHECK (qtd_calcados >= 0),
  qtd_acessorios     INTEGER     NOT NULL DEFAULT 0 CHECK (qtd_acessorios >= 0),
  data_movimentacao  DATE        NOT NULL DEFAULT CURRENT_DATE,
  observacoes        TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_movimentacoes_pessoa_id ON movimentacoes_roupas (pessoa_id);
CREATE INDEX IF NOT EXISTS idx_movimentacoes_data      ON movimentacoes_roupas (data_movimentacao DESC);

-- =============================================================
-- Usuário administrador padrão (senha: admin123 — altere após o primeiro login)
-- crypt() usa bcrypt via pgcrypto (compatível com bcrypt do Node.js)
-- =============================================================
INSERT INTO usuarios (nome, email, senha_hash)
VALUES (
  'Administrador',
  'admin@redime.local',
  crypt('admin123', gen_salt('bf', 10))
)
ON CONFLICT (email) DO NOTHING;
