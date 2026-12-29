-- Rol semanal del coach Mike, completado a 120 minutos por día, y los ejercicios que usa.
-- Nunca toca lo que ya exista: ni ejercicios básicos con el mismo nombre, ni un plan que Mike ya tenga este mes.
SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);

INSERT INTO ejercicio (id, gimnasio_id, categoria_codigo, nombre, descripcion, es_basico, estado, visibilidad, creado_por, formalizado_por, formalizado_en)
SELECT gen_random_uuid(), '00000000-0000-4000-8000-000000000101', t.enfoque, t.nombre, t.descripcion, true, 'formalizado', 'compartido',
       '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000201', now()
FROM (VALUES
  ('calentamiento', 'Trote',                     'Correr a paso cómodo para entrar en calor. Debes poder platicar mientras corres.'),
  ('calentamiento', 'Movilidad articular',       'Círculos suaves de cuello, hombros, cadera, rodillas y tobillos antes de golpear.'),
  ('fuerza',        'Press militar',             'De pie, sube las mancuernas de los hombros hasta estirar los brazos. Abdomen firme y espalda recta.'),
  ('fuerza',        'Remo con mancuerna',        'Inclinado y con la espalda recta, jala la mancuerna hacia la cadera y baja despacio.'),
  ('fuerza',        'Lagartijas',                'Cuerpo recto de cabeza a talones; baja el pecho cerca del piso. Apoya las rodillas si empiezas.'),
  ('fuerza',        'Sentadillas',               'Pies al ancho de los hombros; baja la cadera con el pecho arriba y los talones en el piso.'),
  ('fuerza',        'Plancha y abdomen',         'Plancha sobre antebrazos y abdominales controlados, sin jalar el cuello.'),
  ('velocidad',     'Sombra con mancuernas',     'Sombra con mancuernas ligeras: manos rápidas y golpes cortos, sin estirar de golpe el codo.'),
  ('velocidad',     'Costal de velocidad',       'Combinaciones cortas y rápidas en el costal. Importa la rapidez, no la fuerza.'),
  ('velocidad',     'Sprints en costal',         'Ráfagas de 6 a 10 segundos a máxima velocidad; lo que resta del round, golpe suave.'),
  ('velocidad',     'Escalera de agilidad',      'Pasos rápidos dentro de la escalera, en la punta de los pies. También sirve cinta en el piso.'),
  ('velocidad',     'Juego de pies',             'Adelante, atrás y a los lados sin cruzar los pies ni perder la guardia.'),
  ('resistencia',   'Sombra de soltura',         'Sombra continua y relajada: hombros sueltos, respiración constante y sin dejar de moverse.'),
  ('resistencia',   'Saltos',                    'Saltos seguidos con caída suave y rodillas flexionadas.'),
  ('resistencia',   'Burpees',                   'Baja a plancha, regresa y salta. Sin salto si empiezas.'),
  ('estrategia',    'Esquivos y desplazamientos', 'Desde la guardia: cabeceo, paso lateral y salida en ángulo, y regreso a la guardia.'),
  ('estrategia',    'Plan y señal',              'Empiezas con un plan de pelea y, a la señal del coach, cambias a otro.'),
  ('estrategia',    'Sparring',                  'Práctica controlada en el ring con careta, protector bucal y guantes de 16 oz, solo cuando tu coach lo indique.'),
  ('enfriamiento',  'Estiramiento general',      'Pecho, hombros, espalda y piernas; de 20 a 30 segundos por postura, sin rebotar.'),
  ('enfriamiento',  'Estiramiento de muñecas',   'Flexión, extensión y círculos suaves de muñecas y antebrazos.')
) AS t(enfoque, nombre, descripcion)
WHERE NOT EXISTS (
  SELECT 1 FROM ejercicio e
  WHERE e.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND e.es_basico AND lower(e.nombre) = lower(t.nombre));

DO $$
DECLARE
  gym      uuid := '00000000-0000-4000-8000-000000000101';
  mike     uuid;
  mes_hoy  text := to_char(now() AT TIME ZONE 'America/Mexico_City', 'YYYY-MM');
  plan     uuid := gen_random_uuid();
  r        jsonb;
  b        record;
  e        record;
  rutina_n uuid;
  bloque_n uuid;
  ejer     uuid;
  puestos  int := 0;
  fuera    int;
  -- Bloque: [enfoque, minutos, rounds, nota, [[ejercicio, detalle, modalidad]…]]
  semana   jsonb := '[
    {"dia": 1, "nombre": "Lunes · Fuerza", "bloques": [
      ["calentamiento", 20, null, "", [["Trote", "15 min"], ["Movilidad articular", "5 min"]]],
      ["estrategia", 20, null, "Frente al espejo: jab, recto, ganchos y uppercut.", [["Sombra", ""]]],
      ["velocidad", 8, 2, "", [["Sprints en costal", ""]]],
      ["fuerza", 16, 4, "Combinaciones de fuerza.", [["Costal", "duro"]]],
      ["fuerza", 10, null, "", [["Gobernadora", "", "parejas"]]],
      ["fuerza", 30, null, "Primero la técnica, luego el peso.", [["Press militar", "15 min"], ["Remo con mancuerna", "15 min"]]],
      ["fuerza", 6, null, "", [["Plancha y abdomen", ""]]],
      ["enfriamiento", 10, null, "", [["Estiramiento general", ""]]]]},
    {"dia": 2, "nombre": "Martes · Velocidad", "bloques": [
      ["calentamiento", 20, null, "", [["Trote", "15 min"], ["Movilidad articular", "5 min"]]],
      ["velocidad", 25, null, "Manos rápidas, jab doble y cortas. Túrnense las mancuernas; mientras, sombra sin peso.", [["Sombra con mancuernas", ""]]],
      ["velocidad", 25, null, "Combinaciones cortas.", [["Costal de velocidad", "4 rounds"]]],
      ["velocidad", 25, null, "Ejercicios de pies.", [["Escalera de agilidad", ""]]],
      ["fuerza", 10, null, "", [["Lagartijas", "3 × 10"], ["Sentadillas", "3 × 15"]]],
      ["enfriamiento", 15, null, "", [["Estiramiento de muñecas", ""]]]]},
    {"dia": 3, "nombre": "Miércoles · Resistencia", "bloques": [
      ["calentamiento", 20, null, "", [["Trote", "15 min"], ["Movilidad articular", "5 min"]]],
      ["velocidad", 8, 2, "", [["Sprints en costal", ""]]],
      ["resistencia", 30, null, "", [["Sombra de soltura", ""]]],
      ["resistencia", 30, null, "En circuito, a tu nivel. Si te mareas, para y avisa.", [["Saltos", ""], ["Burpees", ""], ["Cuerda", ""]]],
      ["fuerza", 7, null, "", [["Plancha y abdomen", ""]]],
      ["resistencia", 15, null, "Bajando el ritmo.", [["Sombra de soltura", ""]]],
      ["enfriamiento", 10, null, "", [["Estiramiento general", ""]]]]},
    {"dia": 4, "nombre": "Jueves · Estrategia", "bloques": [
      ["calentamiento", 20, null, "Lectura del rival y adaptación.", [["Movilidad articular", "5 min"], ["Sombra", "15 min"]]],
      ["estrategia", 30, null, "Técnica de guardia.", [["Esquivos y desplazamientos", ""]]],
      ["estrategia", 30, null, "Combinaciones y estrategia.", [["Costal", ""]]],
      ["estrategia", 30, null, "Cambio de estrategia.", [["Plan y señal", ""]]],
      ["enfriamiento", 10, null, "Repaso lento y técnico frente al espejo.", [["Sombra", "5 min"], ["Estiramiento general", "5 min"]]]]},
    {"dia": 5, "nombre": "Viernes · Sparring", "bloques": [
      ["calentamiento", 20, null, "", [["Trote", "15 min"], ["Movilidad articular", "5 min"]]],
      ["estrategia", 8, 2, "", [["Sombra", ""]]],
      ["velocidad", 8, 2, "", [["Juego de pies", ""]]],
      ["estrategia", 40, 10, "Sparring solo si tu coach te lo indica, con careta, protector bucal y guantes de 16 oz. Menores, solo con permiso firmado de su tutor. Los demás, costal.", [["Sparring", "3 a 4 rounds por persona", "parejas"], ["Costal", "si no haces sparring"]]],
      ["resistencia", 12, 3, "Ligero, para soltar.", [["Costal", ""]]],
      ["fuerza", 20, null, "Ejercicios complementarios.", [["Lagartijas", "3 × 10"], ["Sentadillas", "3 × 15"], ["Plancha y abdomen", "5 min"]]],
      ["enfriamiento", 12, null, "", [["Estiramiento de muñecas", "6 min"], ["Estiramiento general", "6 min"]]]]}
  ]';
BEGIN
  SELECT id INTO mike FROM coach WHERE gimnasio_id = gym AND usuario_id = '00000000-0000-4000-8000-000000000202';
  IF mike IS NULL THEN
    RAISE NOTICE 'Semana de Mike: no se encontró al coach; solo se cargaron los ejercicios.';
    RETURN;
  END IF;

  -- El plan solo se crea si Mike tiene turnos de lunes a viernes y aún no tiene plan este mes.
  IF EXISTS (SELECT 1 FROM plan_trabajo WHERE coach_id = mike AND mes = mes_hoy) THEN
    RAISE NOTICE 'Semana de Mike: ya tenía plan en %; se respeta y solo se agregan las rutinas.', mes_hoy;
    plan := NULL;
  ELSIF NOT EXISTS (SELECT 1 FROM asignacion_horario WHERE coach_id = mike AND hasta IS NULL AND dia_semana BETWEEN 1 AND 5) THEN
    RAISE NOTICE 'Semana de Mike: no tiene turnos de lunes a viernes; se agregan las rutinas sin plan.';
    plan := NULL;
  ELSE
    INSERT INTO plan_trabajo (id, gimnasio_id, coach_id, mes, es_fijo, estado, enviado_en, revisado_en, comentario)
    VALUES (plan, gym, mike, mes_hoy, true, 'aprobado', now(), now(), 'Rol semanal de Mike, cargado a petición de la dirección.');
  END IF;

  FOR r IN SELECT * FROM jsonb_array_elements(semana) LOOP
    rutina_n := gen_random_uuid();
    INSERT INTO rutina (id, gimnasio_id, coach_id, nombre) VALUES (rutina_n, gym, mike, r->>'nombre');
    FOR b IN SELECT v, n FROM jsonb_array_elements(r->'bloques') WITH ORDINALITY AS x(v, n) LOOP
      bloque_n := gen_random_uuid();
      INSERT INTO rutina_bloque (id, rutina_id, gimnasio_id, orden, tipo, minutos, rounds, descripcion)
      VALUES (bloque_n, rutina_n, gym, b.n, b.v->>0, (b.v->>1)::smallint, (b.v->>2)::smallint, b.v->>3);
      FOR e IN SELECT v, n FROM jsonb_array_elements(b.v->4) WITH ORDINALITY AS x(v, n) LOOP
        SELECT id INTO ejer FROM ejercicio
        WHERE gimnasio_id = gym AND es_basico AND estado = 'formalizado' AND lower(nombre) = lower(e.v->>0) LIMIT 1;
        -- Si el ejercicio básico se fusionó o archivó, se omite el renglón en vez de detener todo.
        IF ejer IS NULL THEN
          RAISE NOTICE 'Semana de Mike: falta el ejercicio %.', e.v->>0;
        ELSE
          INSERT INTO bloque_elemento (id, bloque_id, gimnasio_id, orden, ejercicio_id, modalidad, detalle)
          VALUES (gen_random_uuid(), bloque_n, gym, e.n, ejer, coalesce(e.v->>2, 'individual'), e.v->>1);
        END IF;
      END LOOP;
    END LOOP;
    IF plan IS NOT NULL THEN
      INSERT INTO plan_turno (plan_id, gimnasio_id, dia_semana, franja_id, rutina_id)
      SELECT plan, gym, dia_semana, franja_id, rutina_n FROM asignacion_horario
      WHERE coach_id = mike AND hasta IS NULL AND dia_semana = (r->>'dia')::int;
      GET DIAGNOSTICS fuera = ROW_COUNT;
      puestos := puestos + fuera;
    END IF;
  END LOOP;

  SELECT count(*) INTO fuera FROM asignacion_horario WHERE coach_id = mike AND hasta IS NULL AND dia_semana NOT BETWEEN 1 AND 5;
  RAISE NOTICE 'Semana de Mike: 5 rutinas; % turnos con rutina; % turnos de fin de semana sin rutina.', puestos, fuera;
END $$;
