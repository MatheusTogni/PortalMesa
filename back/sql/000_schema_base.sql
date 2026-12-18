-- Schema completo do banco. Rodar uma vez, do zero, num banco vazio.
-- Prefixos por módulo: sis_ (sistema/usuários), soc_ (social), rou_ (roupas), ofi_ (oficinas), eve_ (eventos), fin_ (financeiro).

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

-- modulo aceito hoje pela API: 'roupas' | 'social' | 'oficinas' | 'eventos' | 'admin' | 'financeiro_leitura' (back/src/admin/admin.dto.ts)
CREATE TABLE sis_usuarios_modulos (
  usuario_id UUID NOT NULL REFERENCES sis_usuarios(id) ON DELETE CASCADE,
  modulo     VARCHAR(30) NOT NULL,
  PRIMARY KEY (usuario_id, modulo)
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

-- Adultos atendidos (brechó, visitas). Crianças ficam em soc_criancas.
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
  trabalha            BOOLEAN,
  local_trabalho      TEXT,
  faixa_renda         TEXT CHECK (faixa_renda IN ('ate_500', '500_1000', '1000_1500', '1500_2000', '2000_3000', 'acima_3000')),
  desempregado_desde  DATE, -- sempre o dia 1 do mês informado
  procura_emprego     BOOLEAN,
  area_emprego_id     UUID REFERENCES soc_areas_emprego(id) ON DELETE SET NULL,
  recebe_auxilio      BOOLEAN,
  credito_brecho      NUMERIC(12,2) CHECK (credito_brecho >= 0), -- valor liberado por ida ao brechó, não acumula
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Crianças: filhos das pessoas atendidas e alunos das oficinas (o mesmo cadastro serve aos dois).
-- Quando a família não tem ficha no social, o contato fica em responsavel_nome/responsavel_telefone.
CREATE TABLE soc_criancas (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome                 TEXT NOT NULL,
  data_nascimento      DATE,
  escola_id            UUID REFERENCES soc_escolas(id) ON DELETE SET NULL,
  responsavel_nome     TEXT,
  responsavel_telefone TEXT,
  observacoes          TEXT, -- alergias, autorização de imagem etc.
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Uma criança pode ter mais de um responsável com ficha (mãe e pai).
CREATE TABLE soc_criancas_responsaveis (
  crianca_id UUID NOT NULL REFERENCES soc_criancas(id) ON DELETE CASCADE,
  pessoa_id  UUID NOT NULL REFERENCES soc_pessoas(id) ON DELETE CASCADE,
  PRIMARY KEY (crianca_id, pessoa_id)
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
-- OFICINAS (módulo `oficinas`) — o social cadastra oficinas e inscrições; o professor faz a chamada
-- ============================================================================

CREATE TABLE ofi_oficinas (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome         TEXT NOT NULL,
  descricao    TEXT,
  dias_horario TEXT, -- texto livre, ex.: "Seg e Qua, 14h–16h"
  ativa        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Professor = usuário com o módulo `oficinas`; só faz chamada das oficinas vinculadas aqui.
CREATE TABLE ofi_oficinas_professores (
  oficina_id UUID NOT NULL REFERENCES ofi_oficinas(id) ON DELETE CASCADE,
  usuario_id UUID NOT NULL REFERENCES sis_usuarios(id) ON DELETE CASCADE,
  PRIMARY KEY (oficina_id, usuario_id)
);

-- Aluno é uma criança ou um adulto (exatamente um dos dois). data_fim preenchida = saiu da oficina
-- (o histórico de presença é mantido). A API garante no máximo uma inscrição ativa por aluno e oficina.
CREATE TABLE ofi_inscricoes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  oficina_id  UUID NOT NULL REFERENCES ofi_oficinas(id) ON DELETE CASCADE,
  crianca_id  UUID REFERENCES soc_criancas(id) ON DELETE CASCADE,
  pessoa_id   UUID REFERENCES soc_pessoas(id) ON DELETE CASCADE,
  data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
  data_fim    DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (num_nonnulls(crianca_id, pessoa_id) = 1),
  CHECK (data_fim IS NULL OR data_fim >= data_inicio)
);

-- Um encontro da oficina = uma chamada.
CREATE TABLE ofi_aulas (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  oficina_id UUID NOT NULL REFERENCES ofi_oficinas(id) ON DELETE CASCADE,
  data       DATE NOT NULL,
  observacao TEXT,
  usuario_id UUID REFERENCES sis_usuarios(id) ON DELETE SET NULL, -- quem fez a chamada
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (oficina_id, data)
);

CREATE TABLE ofi_presencas (
  aula_id      UUID NOT NULL REFERENCES ofi_aulas(id) ON DELETE CASCADE,
  inscricao_id UUID NOT NULL REFERENCES ofi_inscricoes(id) ON DELETE CASCADE,
  presente     BOOLEAN NOT NULL,
  PRIMARY KEY (aula_id, inscricao_id)
);

-- ============================================================================
-- EVENTOS (módulo `eventos`) — o admin cadastra produtos e eventos e abre/fecha; o vendedor registra
-- ============================================================================

-- Cardápio único: todo produto ativo aparece em todo evento.
CREATE TABLE eve_produtos (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL,
  valor      NUMERIC(12,2) NOT NULL CHECK (valor >= 0),
  tipo       TEXT NOT NULL CHECK (tipo IN ('comida', 'bebida')),
  ativo      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE eve_eventos (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       TEXT NOT NULL,
  data       DATE NOT NULL DEFAULT CURRENT_DATE,
  aberto     BOOLEAN NOT NULL DEFAULT FALSE, -- só evento aberto aceita registro do vendedor
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Cada "Registrar" grava uma linha por produto; o resumo soma tudo (não há pedido).
-- valor_unitario guarda o preço do momento; quantidade negativa = ajuste feito pelo admin.
CREATE TABLE eve_lancamentos (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evento_id      UUID NOT NULL REFERENCES eve_eventos(id) ON DELETE CASCADE,
  produto_id     UUID NOT NULL REFERENCES eve_produtos(id) ON DELETE RESTRICT,
  quantidade     INTEGER NOT NULL CHECK (quantidade <> 0),
  valor_unitario NUMERIC(12,2) NOT NULL CHECK (valor_unitario >= 0),
  usuario_id     UUID REFERENCES sis_usuarios(id) ON DELETE SET NULL, -- quem registrou
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- FINANCEIRO (só `admin`) — lançamentos importados do extrato OFX do banco
-- ============================================================================

-- Criada na primeira importação de cada conta.
CREATE TABLE fin_contas (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  banco      TEXT NOT NULL, -- BANKID do OFX (756 = Sicoob)
  agencia    TEXT NOT NULL,
  conta      TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (banco, agencia, conta)
);

-- Uma linha por arquivo importado; excluir a importação apaga os lançamentos que ela trouxe.
CREATE TABLE fin_importacoes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conta_id      UUID NOT NULL REFERENCES fin_contas(id) ON DELETE RESTRICT,
  arquivo_nome  TEXT NOT NULL,
  data_inicio   DATE NOT NULL, -- período dos lançamentos gravados
  data_fim      DATE NOT NULL,
  qtd_novos     INTEGER NOT NULL,
  qtd_repetidos INTEGER NOT NULL,
  saldo         NUMERIC(14,2), -- LEDGERBAL do arquivo
  saldo_data    DATE,
  usuario_id    UUID REFERENCES sis_usuarios(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- O FITID da Sicoob é data + valor + sequência e pode repetir entre entrada e saída do mesmo valor no
-- mesmo dia, por isso a chave inclui o valor. Movimentos do dia da importação não são gravados.
-- origem 'manual' = lançado na tela (ex.: pago em dinheiro): sem importação nem FITID; conta_id NULL = sem conta do banco.
CREATE TABLE fin_lancamentos (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  origem        TEXT NOT NULL DEFAULT 'ofx' CHECK (origem IN ('ofx', 'manual')),
  conta_id      UUID REFERENCES fin_contas(id) ON DELETE RESTRICT,
  importacao_id UUID REFERENCES fin_importacoes(id) ON DELETE CASCADE,
  fitid         TEXT,
  data          DATE NOT NULL,
  valor         NUMERIC(14,2) NOT NULL CHECK (valor <> 0), -- negativo = saída
  historico     TEXT, -- MEMO do OFX / observação do manual
  descricao     TEXT, -- NAME do OFX (quem pagou/recebeu)
  documento     TEXT,
  usuario_id    UUID REFERENCES sis_usuarios(id) ON DELETE SET NULL, -- quem lançou (manual)
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (origem = 'manual' OR (conta_id IS NOT NULL AND importacao_id IS NOT NULL AND fitid IS NOT NULL)),
  UNIQUE (conta_id, fitid, valor)
);

-- Arquivos da nota fiscal de uma saída (uma nota pode ter várias folhas).
CREATE TABLE fin_lancamentos_notas (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lancamento_id UUID NOT NULL REFERENCES fin_lancamentos(id) ON DELETE CASCADE,
  arquivo       TEXT NOT NULL, -- nome do arquivo em <UPLOADS_DIR>/notas-fiscais/
  nome          TEXT NOT NULL, -- nome original do arquivo enviado
  mime_type     TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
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
FROM novo_usuario, unnest(ARRAY['roupas', 'social', 'oficinas', 'eventos', 'admin']) AS modulo;
