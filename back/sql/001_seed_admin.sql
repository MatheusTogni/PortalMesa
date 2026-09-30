-- Cria um usuário com acesso a todos os módulos, para o primeiro login no ambiente local.
-- Requer 000_schema_base.sql já aplicado (usa a extensão pgcrypto de lá).
-- Troque a senha abaixo antes de rodar, ou troque-a pela UI (admin > usuários) depois do primeiro login.

WITH novo_usuario AS (
  INSERT INTO usuarios (nome, login, senha_hash)
  VALUES ('Administrador', 'admin', crypt('admin123', gen_salt('bf', 10)))
  RETURNING id
)
INSERT INTO usuarios_modulos (usuario_id, modulo)
SELECT id, modulo
FROM novo_usuario, unnest(ARRAY['roupas', 'familias', 'admin', 'financeiro']) AS modulo;
