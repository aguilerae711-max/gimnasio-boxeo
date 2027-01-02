-- La técnica se ordena por el momento de la pelea: entrar, estar dentro y salir de la línea de ataque.
SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);

UPDATE ejercicio e SET grupo = t.grupo, familia = t.familia
FROM (VALUES
  ('Paso adelante y atrás', 'Entrar a la línea de ataque', NULL),
  ('Paso y jab', 'Entrar a la línea de ataque', NULL),
  ('Paso de péndulo', 'Entrar a la línea de ataque', NULL),
  ('Paso en V', 'Entrar a la línea de ataque', NULL),
  ('Shuffle de cambio', 'Entrar a la línea de ataque', NULL),
  ('Cabeceo hacia afuera', 'Dentro de la línea de ataque', 'Cabeceos'),
  ('Cabeceo hacia adentro', 'Dentro de la línea de ataque', 'Cabeceos'),
  ('Cabeceo doble', 'Dentro de la línea de ataque', 'Cabeceos'),
  ('Cabeceo en U', 'Dentro de la línea de ataque', 'Cabeceos'),
  ('Cabeceo bajo la cuerda', 'Dentro de la línea de ataque', 'Cabeceos'),
  ('Agacharse', 'Dentro de la línea de ataque', 'Esquivas'),
  ('Esquiva hacia atrás', 'Dentro de la línea de ataque', 'Esquivas'),
  ('Esquivos y desplazamientos', 'Dentro de la línea de ataque', 'Esquivas'),
  ('Bloqueo alto', 'Dentro de la línea de ataque', 'Bloqueos y desvíos'),
  ('Bloqueo al cuerpo', 'Dentro de la línea de ataque', 'Bloqueos y desvíos'),
  ('Desvío de recto', 'Dentro de la línea de ataque', 'Bloqueos y desvíos'),
  ('Defensa de hombro', 'Dentro de la línea de ataque', 'Bloqueos y desvíos'),
  ('Cabeceo y contragolpe', 'Dentro de la línea de ataque', 'Contragolpes'),
  ('Desvío y recto', 'Dentro de la línea de ataque', 'Contragolpes'),
  ('Cabeceo en U y gancho', 'Dentro de la línea de ataque', 'Contragolpes'),
  ('Paso atrás y recto', 'Dentro de la línea de ataque', 'Contragolpes'),
  ('Amarre', 'Dentro de la línea de ataque', NULL),
  ('Cambio de guardia', 'Dentro de la línea de ataque', NULL),
  ('Entrada y salida', 'Salir de la línea de ataque', NULL),
  ('Paso lateral', 'Salir de la línea de ataque', NULL),
  ('Paso en L', 'Salir de la línea de ataque', NULL),
  ('Salida en ángulo', 'Salir de la línea de ataque', NULL),
  ('Pivoteo con el pie de adelante', 'Salir de la línea de ataque', 'Pivoteos'),
  ('Pivoteo con el pie de atrás', 'Salir de la línea de ataque', 'Pivoteos'),
  ('Pivoteo después del gancho', 'Salir de la línea de ataque', 'Pivoteos')
) AS t(nombre, grupo, familia)
WHERE e.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND e.es_basico AND e.categoria_codigo = 'estrategia' AND e.nombre = t.nombre;

-- Lo que propusieron los coaches con los grupos anteriores.
UPDATE ejercicio SET grupo = CASE grupo
    WHEN 'Técnica · Pasos' THEN 'Entrar a la línea de ataque'
    WHEN 'Técnica · Pivoteos' THEN 'Salir de la línea de ataque'
    WHEN 'Técnica · Ángulos y salidas' THEN 'Salir de la línea de ataque'
    ELSE 'Dentro de la línea de ataque' END
WHERE categoria_codigo = 'estrategia' AND grupo LIKE 'Técnica · %';
