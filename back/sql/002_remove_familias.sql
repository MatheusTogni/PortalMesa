BEGIN;

DELETE FROM usuarios_modulos WHERE modulo = 'familias';

DROP TABLE IF EXISTS pessoas_acompanhamento;

ALTER TABLE pessoas_roupas DROP COLUMN IF EXISTS familia_id;
ALTER TABLE alunos DROP COLUMN IF EXISTS familia_id;

DROP TABLE IF EXISTS familias;

COMMIT;
