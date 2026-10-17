-- Schema completo do banco. Rodar uma vez, do zero, num banco vazio.
-- Prefixos por módulo: sis_ (sistema/usuários), fin_ (financeiro), soc_ (social), rou_ (roupas).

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

-- modulo aceito hoje pela API: 'roupas' | 'social' | 'admin' | 'financeiro' (back/src/admin/admin.dto.ts)
CREATE TABLE sis_usuarios_modulos (
  usuario_id UUID NOT NULL REFERENCES sis_usuarios(id) ON DELETE CASCADE,
  modulo     VARCHAR(30) NOT NULL,
  PRIMARY KEY (usuario_id, modulo)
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
-- SOCIAL (módulo `social`) — cadastro de pessoas/beneficiários, antes de roupas
-- por causa da FK rou_movimentacoes.pessoa_id
-- ============================================================================

CREATE TABLE soc_areas_emprego (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE soc_escolas (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE soc_auxilios (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE soc_oficinas (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL,
  descricao  TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Booleanos NULL = pergunta ainda não respondida (conta como pendência do cadastro completo).
CREATE TABLE soc_pessoas (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome                TEXT NOT NULL,
  telefone            TEXT,
  endereco            TEXT,
  bairro              TEXT,
  qtd_filhos          INTEGER NOT NULL DEFAULT 0,
  data_nascimento     DATE,
  estado_civil        TEXT CHECK (estado_civil IN ('solteiro', 'casado', 'uniao_estavel', 'separado', 'viuvo')),
  escola_id           UUID REFERENCES soc_escolas(id) ON DELETE SET NULL, -- onde estuda (usado sobretudo pelos filhos)
  trabalha            BOOLEAN,
  local_trabalho      TEXT,
  faixa_renda         TEXT CHECK (faixa_renda IN ('ate_500', '500_1000', '1000_1500', '1500_2000', '2000_3000', 'acima_3000')),
  desempregado_desde  DATE, -- sempre o dia 1 do mês informado
  procura_emprego     BOOLEAN,
  area_emprego_id     UUID REFERENCES soc_areas_emprego(id) ON DELETE SET NULL,
  participa_oficina   BOOLEAN,
  recebe_auxilio      BOOLEAN,
  credito_brecho      NUMERIC(12,2) CHECK (credito_brecho >= 0), -- valor liberado por ida ao brechó, não acumula
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Filhos também são pessoas (soc_pessoas); este vínculo diz quem é responsável por quem.
-- Um filho pode ter mais de um responsável (mãe e pai cadastrados).
CREATE TABLE soc_pessoas_responsaveis (
  pessoa_id      UUID NOT NULL REFERENCES soc_pessoas(id) ON DELETE CASCADE, -- o filho
  responsavel_id UUID NOT NULL REFERENCES soc_pessoas(id) ON DELETE CASCADE,
  PRIMARY KEY (pessoa_id, responsavel_id),
  CHECK (pessoa_id <> responsavel_id)
);

CREATE TABLE soc_pessoas_oficinas (
  pessoa_id  UUID NOT NULL REFERENCES soc_pessoas(id) ON DELETE CASCADE,
  oficina_id UUID NOT NULL REFERENCES soc_oficinas(id) ON DELETE CASCADE,
  PRIMARY KEY (pessoa_id, oficina_id)
);

CREATE TABLE soc_pessoas_auxilios (
  pessoa_id  UUID NOT NULL REFERENCES soc_pessoas(id) ON DELETE CASCADE,
  auxilio_id UUID NOT NULL REFERENCES soc_auxilios(id) ON DELETE CASCADE,
  PRIMARY KEY (pessoa_id, auxilio_id)
);

-- Arquivos ficam em <UPLOADS_DIR>/pessoas/<pessoa_id>/<arquivo> no backend.
CREATE TABLE soc_documentos (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id     UUID NOT NULL REFERENCES soc_pessoas(id) ON DELETE CASCADE,
  tipo          TEXT NOT NULL CHECK (tipo IN ('rg_cpf', 'comprovante_residencia', 'outro')),
  nome_original TEXT NOT NULL,
  arquivo       TEXT NOT NULL,
  mime_type     TEXT NOT NULL,
  tamanho       INTEGER NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE soc_visitas (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id  UUID NOT NULL REFERENCES soc_pessoas(id) ON DELETE CASCADE,
  data_hora  TIMESTAMPTZ NOT NULL,
  relato     TEXT NOT NULL,
  usuario_id UUID REFERENCES sis_usuarios(id) ON DELETE SET NULL, -- quem registrou
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROUPAS (módulo `roupas`)
-- ============================================================================

-- Venda é o padrão e usa o crédito da pessoa (credito_usado); a pagar = valor - credito_usado.
CREATE TABLE rou_movimentacoes (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id          UUID NOT NULL REFERENCES soc_pessoas(id) ON DELETE CASCADE,
  tipo               TEXT NOT NULL DEFAULT 'venda' CHECK (tipo IN ('doacao', 'venda')),
  qtd_roupas         INTEGER NOT NULL DEFAULT 0,
  qtd_calcados       INTEGER NOT NULL DEFAULT 0,
  qtd_acessorios     INTEGER NOT NULL DEFAULT 0,
  valor              NUMERIC(12,2) CHECK (valor >= 0),
  credito_usado      NUMERIC(12,2) CHECK (credito_usado >= 0),
  data_movimentacao  DATE NOT NULL DEFAULT CURRENT_DATE,
  observacoes        TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT rou_movimentacoes_valor_tipo_check
    CHECK ((tipo = 'venda' AND valor IS NOT NULL) OR (tipo = 'doacao' AND valor IS NULL))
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
FROM novo_usuario, unnest(ARRAY['roupas', 'social', 'admin', 'financeiro']) AS modulo;
