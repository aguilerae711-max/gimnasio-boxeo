-- Faltaba el recto de atrás al cuerpo; va después del jab al cuerpo.
UPDATE golpe SET orden = orden + 1 WHERE disciplina_id = '00000000-0000-4000-8000-000000000001' AND orden > 8;

INSERT INTO golpe (disciplina_id, codigo, nombre, mano, descripcion, orden) VALUES
  ('00000000-0000-4000-8000-000000000001', '2c', 'Recto al cuerpo', 'atras', 'Recto de atrás dirigido al cuerpo, bajando el nivel con las piernas.', 9);

INSERT INTO golpe_alias (disciplina_id, golpe_codigo, nombre) VALUES
  ('00000000-0000-4000-8000-000000000001', '2c', 'Cross al cuerpo'),
  ('00000000-0000-4000-8000-000000000001', '2c', 'Recto de atrás al cuerpo');
