-- Rodar somente depois de conferir que usuarios_modulos foi populada corretamente
-- (ex: SELECT * FROM usuarios_modulos; e comparar com o SELECT id, nome, modulo FROM usuarios; antigo)
ALTER TABLE usuarios DROP COLUMN modulo;
