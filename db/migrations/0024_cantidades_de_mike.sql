-- Completa cuánto se hace en los ejercicios de la semana de Mike que solo traían el nombre.
-- Solo toca renglones vacíos de rutinas que Mike no ha editado; los tiempos de cada bloque no cambian.
SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);

WITH intactas AS (
  SELECT r.id, r.nombre FROM rutina r JOIN coach c ON c.id = r.coach_id
  WHERE r.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND c.usuario_id = '00000000-0000-4000-8000-000000000202'
    AND NOT r.archivada AND r.cambiada_en = r.creada_en
)
UPDATE bloque_elemento el SET detalle = t.cuanto
FROM intactas r, rutina_bloque b, ejercicio e, (VALUES
  ('Lunes · Fuerza',          2, 'Sombra',                     '5 rounds'),
  ('Lunes · Fuerza',          5, 'Gobernadora',                '5 min cada quien'),
  ('Lunes · Fuerza',          7, 'Plancha y abdomen',          '3 × 30 s y 3 × 15'),
  ('Lunes · Fuerza',          8, 'Estiramiento general',       '30 s por postura'),
  ('Martes · Velocidad',      2, 'Sombra con mancuernas',      '6 rounds'),
  ('Martes · Velocidad',      4, 'Escalera de agilidad',       '5 ejercicios de 5 min'),
  ('Martes · Velocidad',      6, 'Estiramiento de muñecas',    '30 s por postura'),
  ('Miércoles · Resistencia', 3, 'Sombra de soltura',          '3 × 10 min'),
  ('Miércoles · Resistencia', 4, 'Saltos',                     '1 min'),
  ('Miércoles · Resistencia', 4, 'Burpees',                    '1 min'),
  ('Miércoles · Resistencia', 4, 'Cuerda',                     '2 min'),
  ('Miércoles · Resistencia', 5, 'Plancha y abdomen',          '3 × 30 s y 3 × 15'),
  ('Miércoles · Resistencia', 6, 'Sombra de soltura',          'continua'),
  ('Miércoles · Resistencia', 7, 'Estiramiento general',       '30 s por postura'),
  ('Jueves · Estrategia',     2, 'Esquivos y desplazamientos', '7 rounds'),
  ('Jueves · Estrategia',     3, 'Costal',                     '7 rounds'),
  ('Jueves · Estrategia',     4, 'Plan y señal',               '7 rounds')
) AS t(rutina, orden, ejercicio, cuanto)
WHERE b.rutina_id = r.id AND el.bloque_id = b.id AND e.id = el.ejercicio_id
  AND r.nombre = t.rutina AND b.orden = t.orden AND lower(e.nombre) = lower(t.ejercicio) AND el.detalle = '';

-- El circuito del miércoles: 6 vueltas de 5 minutos con descanso son sus 30 minutos.
UPDATE rutina_bloque b SET descripcion = '6 vueltas, con 1 min de descanso entre vueltas. A tu nivel; si te mareas, para y avisa.'
FROM rutina r JOIN coach c ON c.id = r.coach_id
WHERE b.rutina_id = r.id AND r.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND c.usuario_id = '00000000-0000-4000-8000-000000000202'
  AND r.nombre = 'Miércoles · Resistencia' AND NOT r.archivada AND r.cambiada_en = r.creada_en
  AND b.orden = 4 AND b.descripcion = 'En circuito, a tu nivel. Si te mareas, para y avisa.';
