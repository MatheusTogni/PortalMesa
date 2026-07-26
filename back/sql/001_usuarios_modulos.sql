CREATE TABLE usuarios_modulos (
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  modulo     VARCHAR(30) NOT NULL,
  PRIMARY KEY (usuario_id, modulo)
);

INSERT INTO usuarios_modulos (usuario_id, modulo)
SELECT id, modulo FROM usuarios WHERE modulo IS NOT NULL
ON CONFLICT DO NOTHING;
