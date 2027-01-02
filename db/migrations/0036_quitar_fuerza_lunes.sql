-- Mike ya usa sus rutinas por número. La que conserve "lunes" y "fuerza" en el nombre se archiva (no se borra)
-- y sus turnos pasan a "Fuerza 1"; si no hubiera otra de fuerza, solo cambia de nombre.
SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);

DO $$
DECLARE
  r record;
  destino uuid;
BEGIN
  FOR r IN
    SELECT ru.id, ru.coach_id FROM rutina ru JOIN coach c ON c.id = ru.coach_id
    WHERE ru.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND c.usuario_id = '00000000-0000-4000-8000-000000000202'
      AND NOT ru.archivada AND ru.nombre ILIKE '%fuerza%' AND ru.nombre ILIKE '%lunes%'
    ORDER BY ru.creada_en
  LOOP
    SELECT id INTO destino FROM rutina
    WHERE coach_id = r.coach_id AND NOT archivada AND nombre ILIKE 'fuerza%' AND nombre NOT ILIKE '%lunes%'
    ORDER BY (lower(nombre) = 'fuerza 1') DESC, nombre LIMIT 1;
    IF destino IS NULL THEN
      UPDATE rutina SET nombre = 'Fuerza 1' WHERE id = r.id;
    ELSE
      UPDATE plan_turno SET rutina_id = destino WHERE rutina_id = r.id;
      UPDATE rutina SET archivada = true WHERE id = r.id;
    END IF;
  END LOOP;
END $$;
