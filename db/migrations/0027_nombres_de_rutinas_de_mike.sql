-- Las rutinas de Mike se llaman por lo que trabajan y un número, no por el día: "Lunes · Fuerza" pasa a "Fuerza 1".
-- Así la misma rutina sirve en cualquier día u horario. No cambia su contenido ni en qué turnos está puesta.
SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);

DO $$
DECLARE
  r record;
  base text;
  n int;
BEGIN
  FOR r IN
    SELECT ru.id, ru.coach_id, ru.nombre FROM rutina ru JOIN coach c ON c.id = ru.coach_id
    WHERE ru.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND c.usuario_id = '00000000-0000-4000-8000-000000000202'
      AND NOT ru.archivada AND ru.nombre ~ '^(Lunes|Martes|Miércoles|Jueves|Viernes) · (Fuerza|Velocidad|Resistencia|Estrategia|Sparring)( \d{1,3})?$'
    ORDER BY ru.creada_en, ru.nombre
  LOOP
    base := regexp_replace(regexp_replace(r.nombre, '^\S+ · ', ''), ' \d+$', '');
    n := coalesce(substring(r.nombre FROM ' (\d+)$')::int, 1);
    WHILE EXISTS (SELECT 1 FROM rutina WHERE coach_id = r.coach_id AND NOT archivada AND id <> r.id AND lower(nombre) = lower(base || ' ' || n)) LOOP
      n := n + 1;
    END LOOP;
    UPDATE rutina SET nombre = base || ' ' || n WHERE id = r.id;
  END LOOP;
END $$;
