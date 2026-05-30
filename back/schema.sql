-- Schema completo do banco mesadb

CREATE TABLE pessoas (
  id          SERIAL PRIMARY KEY,
  nome        TEXT NOT NULL,
  telefone    TEXT,
  endereco    TEXT,
  bairro      TEXT,
  qtd_filhos  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE movimentacoes_roupas (
  id                 SERIAL PRIMARY KEY,
  pessoa_id          INTEGER NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
  tipo               TEXT NOT NULL DEFAULT 'saida',
  qtd_roupas         INTEGER NOT NULL DEFAULT 0,
  qtd_calcados       INTEGER NOT NULL DEFAULT 0,
  qtd_acessorios     INTEGER NOT NULL DEFAULT 0,
  data_movimentacao  DATE NOT NULL DEFAULT CURRENT_DATE,
  observacoes        TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE atividades (
  id          SERIAL PRIMARY KEY,
  nome        TEXT NOT NULL,
  modulo      TEXT NOT NULL,
  descricao   TEXT,
  local       TEXT,
  horario     TEXT,
  ativo       BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE alunos (
  id                    SERIAL PRIMARY KEY,
  nome                  TEXT NOT NULL,
  telefone              TEXT,
  endereco              TEXT,
  bairro                TEXT,
  data_nascimento       DATE,
  responsavel           TEXT,
  telefone_responsavel  TEXT,
  observacoes           TEXT,
  ativo                 BOOLEAN NOT NULL DEFAULT true,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE alunos_atividades (
  id           SERIAL PRIMARY KEY,
  aluno_id     INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  atividade_id INTEGER NOT NULL REFERENCES atividades(id) ON DELETE CASCADE,
  ativo        BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (aluno_id, atividade_id)
);

CREATE TABLE chamadas (
  id           SERIAL PRIMARY KEY,
  atividade_id INTEGER NOT NULL REFERENCES atividades(id) ON DELETE CASCADE,
  data_aula    DATE NOT NULL,
  observacoes  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE chamadas_frequencia (
  id         SERIAL PRIMARY KEY,
  chamada_id INTEGER NOT NULL REFERENCES chamadas(id) ON DELETE CASCADE,
  aluno_id   INTEGER NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  presente   BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (chamada_id, aluno_id)
);

CREATE TABLE usuarios (
  id          SERIAL PRIMARY KEY,
  nome        TEXT NOT NULL,
  login       TEXT NOT NULL UNIQUE,
  senha_hash  TEXT NOT NULL,
  modulo      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
