-- Segundo nivel de clasificación dentro de cada pilar, y los ejercicios que faltaban:
-- barra de dominadas, potencia con barra, piernas y cadera, isométricos, juego de pies y defensa por técnica.
ALTER TABLE ejercicio ADD COLUMN grupo text CHECK (length(grupo) BETWEEN 1 AND 60);

SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);

-- Los básicos que ya existen; si la administración les cambió el pilar, se quedan como están.
UPDATE ejercicio e SET grupo = t.grupo
FROM (VALUES
  ('fuerza',      'Press militar',              'Barra y mancuernas'),
  ('fuerza',      'Remo con mancuerna',         'Barra y mancuernas'),
  ('fuerza',      'Lagartijas',                 'Peso corporal'),
  ('fuerza',      'Sentadillas',                'Piernas y cadera'),
  ('fuerza',      'Plancha y abdomen',          'Peso corporal'),
  ('fuerza',      'Gobernadora',                'Golpeo'),
  ('velocidad',   'Juego de pies',              'Juego de pies · Pasos'),
  ('velocidad',   'Escalera de agilidad',       'Juego de pies · Pasos'),
  ('velocidad',   'Sombra con mancuernas',      'Manos rápidas'),
  ('velocidad',   'Costal de velocidad',        'Manos rápidas'),
  ('velocidad',   'Sprints en costal',          'Manos rápidas'),
  ('velocidad',   'Perillas',                   'Manos rápidas'),
  ('resistencia', 'Costal',                     'Golpeo'),
  ('resistencia', 'Sombra de soltura',          'Golpeo'),
  ('resistencia', 'Saltos',                     'Peso corporal'),
  ('resistencia', 'Burpees',                    'Peso corporal'),
  ('estrategia',  'Sombra',                     'Técnica y combate'),
  ('estrategia',  'Manopleo',                   'Técnica y combate'),
  ('estrategia',  'Plan y señal',               'Técnica y combate'),
  ('estrategia',  'Sparring',                   'Técnica y combate'),
  ('estrategia',  'Esquivos y desplazamientos', 'Defensa · Cabeceos y esquivas')
) AS t(enfoque, nombre, grupo)
WHERE e.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND e.es_basico AND e.nombre = t.nombre AND e.categoria_codigo = t.enfoque;

INSERT INTO ejercicio (id, gimnasio_id, categoria_codigo, grupo, nombre, nivel, descripcion, es_basico, estado, visibilidad, creado_por, formalizado_por, formalizado_en)
SELECT gen_random_uuid(), '00000000-0000-4000-8000-000000000101', t.enfoque, t.grupo, t.nombre, t.nivel, t.descripcion, true, 'formalizado', 'compartido',
       '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000201', now()
FROM (VALUES
  -- Barra: un ejercicio por agarre; el peso se anota en la cantidad de la rutina.
  ('fuerza', 'Barra de dominadas', 'Dominadas agarre prono',   'intermedio', 'Palmas al frente, manos un poco más abiertas que los hombros. Sube hasta pasar la barbilla y baja despacio.'),
  ('fuerza', 'Barra de dominadas', 'Dominadas agarre supino',  'intermedio', 'Palmas hacia ti, manos al ancho de los hombros. Trabaja más el bíceps y suele ser el agarre más fácil para empezar.'),
  ('fuerza', 'Barra de dominadas', 'Dominadas agarre neutro',  'intermedio', 'Palmas frente a frente, en agarres paralelos. Es el más cómodo para los hombros.'),
  ('fuerza', 'Barra de dominadas', 'Dominadas agarre abierto', 'avanzado',   'Palmas al frente y manos bien separadas. Trabaja la parte ancha de la espalda; sube sin balancearte.'),
  ('fuerza', 'Barra de dominadas', 'Dominadas agarre cerrado', 'intermedio', 'Manos casi juntas, palmas al frente o hacia ti. Codos pegados al cuerpo durante toda la subida.'),
  ('fuerza', 'Barra de dominadas', 'Dominadas agarre mixto',   'avanzado',   'Una palma al frente y otra hacia ti. Cambia las manos en cada serie para trabajar parejo.'),
  ('fuerza', 'Barra de dominadas', 'Dominadas con peso',       'avanzado',   'Con chaleco, cinturón o mancuerna, en el agarre que elijas. Agrega peso cuando ya hagas 8 completas sin él.'),
  ('fuerza', 'Barra de dominadas', 'Dominadas con ayuda',      'inicial',    'Con liga o con un compañero que te apoye en la subida. Baja tú solo y despacio.'),
  ('fuerza', 'Barra de dominadas', 'Dominadas negativas',      'inicial',    'Empieza arriba, con la barbilla sobre la barra, y baja en 3 a 5 segundos. Sirve para llegar a tu primera dominada.'),
  ('fuerza', 'Barra de dominadas', 'Elevación de piernas en barra', 'intermedio', 'Colgado, sube las rodillas o las piernas estiradas hasta la cadera y baja sin balancearte.'),

  -- Un extremo de la barra fijo en el piso o en una esquina; el peso va en el otro.
  ('fuerza', 'Potencia con barra', 'Empuje de barra a un brazo', 'intermedio', 'Con un extremo de la barra fijo en el piso y peso en el otro, empújala desde el hombro al frente y arriba. Rápido al subir, lento al bajar. Ej.: 4 × 6 por brazo.'),
  ('fuerza', 'Potencia con barra', 'Empuje de barra con giro de cadera', 'avanzado', 'La misma barra fija al piso: empieza de lado, gira el pie de atrás y la cadera, y termina el empuje como un recto. Ej.: 4 × 5 por lado.'),
  ('fuerza', 'Potencia con barra', 'Giros con barra',           'intermedio', 'Barra fija al piso, tomada con las dos manos al frente: llévala de un lado al otro girando pies y cadera, sin doblar la espalda. Ej.: 3 × 8 por lado.'),
  ('fuerza', 'Potencia con barra', 'Sentadilla con giro de cadera', 'avanzado', 'Con peso al pecho, baja en sentadilla y, al subir, gira la cadera y el pie de atrás hacia un lado. Alterna los lados. Ej.: 3 × 6 por lado.'),

  ('fuerza', 'Piernas y cadera', 'Sentadilla con peso',       'intermedio', 'Con barra en la espalda alta o mancuerna al pecho. Baja con la espalda recta y los talones en el piso. Ej.: 4 × 8.'),
  ('fuerza', 'Piernas y cadera', 'Peso muerto',               'intermedio', 'Barra pegada a las piernas y espalda recta; empuja el piso y termina con la cadera al frente, sin arquearte. Ej.: 4 × 6.'),
  ('fuerza', 'Piernas y cadera', 'Peso muerto rumano',        'intermedio', 'Rodillas apenas flexionadas: lleva la cadera hacia atrás y baja la barra hasta media pierna. Trabaja la parte de atrás del muslo. Ej.: 3 × 8.'),
  ('fuerza', 'Piernas y cadera', 'Empuje de cadera con barra', 'intermedio', 'Espalda alta recostada en un banco y la barra sobre la cadera, con una toalla o colchoneta. Sube hasta alinear el cuerpo y aprieta arriba. Ej.: 4 × 8.'),
  ('fuerza', 'Piernas y cadera', 'Zancadas con peso',         'intermedio', 'Paso largo al frente con mancuernas o barra; baja la rodilla de atrás cerca del piso y regresa. Ej.: 3 × 8 por pierna.'),
  ('fuerza', 'Piernas y cadera', 'Patitos',                   'intermedio', 'Camina en cuclillas, con el pecho arriba y la guardia puesta, sin levantarte entre pasos. Ej.: 3 × 10 m.'),
  ('fuerza', 'Piernas y cadera', 'Patitos con peso',          'avanzado',   'Patitos con una mancuerna o un disco al pecho. Agrega peso cuando completes la distancia sin él. Ej.: 3 × 10 m con 5 kg.'),
  ('fuerza', 'Piernas y cadera', 'Elevación de talones',      'inicial',    'Sube a la punta de los pies, aguanta un segundo y baja despacio, con o sin peso. Fortalece la pantorrilla para el juego de pies. Ej.: 3 × 15.'),

  ('fuerza', 'Barra y mancuernas', 'Press de banca',          'intermedio', 'Acostado en el banco, baja la barra al pecho con control y empuja. Con un compañero al pendiente. Ej.: 4 × 8.'),
  ('fuerza', 'Barra y mancuernas', 'Remo con barra',          'intermedio', 'Inclinado y con la espalda recta, jala la barra hacia el ombligo y baja despacio. Ej.: 4 × 8.'),

  ('fuerza', 'Isométricos', 'Dominada sostenida',            'avanzado',   'Sube y quédate con la barbilla sobre la barra, hombros abajo. Ej.: 3 × 10 s.'),
  ('fuerza', 'Isométricos', 'Colgado en barra',              'inicial',    'Brazos estirados y hombros activos, sin encogerlos. Fortalece agarre y antebrazo. Ej.: 3 × 20 s.'),
  ('fuerza', 'Isométricos', 'Plancha frontal',               'inicial',    'Sobre antebrazos, cuerpo recto de cabeza a talones, sin hundir la cadera. Ej.: 3 × 30 s.'),
  ('fuerza', 'Isométricos', 'Plancha lateral',               'intermedio', 'Sobre un antebrazo, con la cadera arriba y el cuerpo en línea. Trabaja los costados. Ej.: 3 × 20 s por lado.'),
  ('fuerza', 'Isométricos', 'Lagartija sostenida',           'intermedio', 'Quédate a media bajada, codos cerca del cuerpo y abdomen firme. Ej.: 3 × 15 s.'),
  ('fuerza', 'Isométricos', 'Sentadilla en pared',           'inicial',    'Espalda en la pared y rodillas a 90 grados, como sentado en una silla. Ej.: 3 × 40 s.'),
  ('fuerza', 'Isométricos', 'Zancada sostenida',             'intermedio', 'Un pie al frente y la rodilla de atrás cerca del piso, torso derecho. Ej.: 3 × 20 s por pierna.'),
  ('fuerza', 'Isométricos', 'Puente de glúteo sostenido',    'inicial',    'Boca arriba, sube la cadera hasta alinear hombros y rodillas, y aprieta. Ej.: 3 × 30 s.'),
  ('fuerza', 'Isométricos', 'Golpe sostenido en pared',      'intermedio', 'Puño en la pared con el brazo casi estirado; empuja desde el pie y la cadera como en un recto. Ej.: 4 × 8 s por mano.'),
  ('fuerza', 'Isométricos', 'Cuello con resistencia',        'inicial',    'Empuja la cabeza contra tu mano sin moverla: al frente, atrás y a los lados. Fuerza suave y pareja. Ej.: 2 × 10 s por lado.'),
  ('resistencia', 'Isométricos', 'Guardia sostenida',        'inicial',    'Mantén la guardia arriba sin bajar las manos; con mancuernas ligeras si ya la dominas. Ej.: 3 × 1 min.'),
  ('resistencia', 'Isométricos', 'Guardia baja sostenida',   'intermedio', 'En guardia con las rodillas flexionadas, sin subir ni perder la postura. Ej.: 3 × 40 s.'),

  ('velocidad', 'Juego de pies · Pasos', 'Paso adelante y atrás', 'inicial', 'Avanza primero con el pie de adelante y retrocede primero con el de atrás. La distancia entre pies no cambia.'),
  ('velocidad', 'Juego de pies · Pasos', 'Paso lateral',          'inicial', 'Mueve primero el pie del lado al que vas y sigue con el otro, sin juntarlos ni cruzarlos.'),
  ('velocidad', 'Juego de pies · Pasos', 'Entrada y salida',      'intermedio', 'Entra a distancia de golpe, marca y sal de inmediato, ligero sobre la punta de los pies.'),
  ('velocidad', 'Juego de pies · Pasos', 'Paso de péndulo',       'intermedio', 'Rebote corto y rítmico adelante y atrás, con el peso cambiando de un pie al otro.'),
  ('velocidad', 'Juego de pies · Pivoteos', 'Pivoteo con el pie de adelante', 'inicial', 'Gira sobre la punta del pie de adelante y lleva el de atrás alrededor. Terminas en guardia y de frente al rival.'),
  ('velocidad', 'Juego de pies · Pivoteos', 'Pivoteo con el pie de atrás',    'intermedio', 'Gira sobre la punta del pie de atrás y acomoda el de adelante para abrir otro ángulo.'),
  ('velocidad', 'Juego de pies · Pivoteos', 'Pivoteo después del gancho',     'intermedio', 'Lanza el gancho de adelante y, con el mismo giro, sal hacia el costado del rival.'),
  ('velocidad', 'Juego de pies · Ángulos y salidas', 'Salida en ángulo',  'intermedio', 'Después de golpear, sal en diagonal en lugar de retroceder en línea recta.'),
  ('velocidad', 'Juego de pies · Ángulos y salidas', 'Paso en L',         'intermedio', 'Un paso atrás y otro a un lado, en forma de L, para quedar fuera de la línea del rival.'),
  ('velocidad', 'Juego de pies · Ángulos y salidas', 'Cambio de guardia', 'avanzado',   'Pasa de guardia derecha a zurda en movimiento, sin juntar los pies ni bajar las manos.'),

  ('estrategia', 'Control del ring', 'Cortar el ring',       'intermedio', 'Muévete en diagonal para cerrarle la salida al rival, en vez de seguirlo.'),
  ('estrategia', 'Control del ring', 'Salir de las cuerdas', 'intermedio', 'Con la espalda en las cuerdas: cúbrete, pivotea o da paso lateral y regresa al centro.'),
  ('estrategia', 'Control del ring', 'Círculo a los dos lados', 'inicial', 'Rodea al rival hacia un lado y al otro a la misma distancia, con el jab listo.'),

  ('estrategia', 'Defensa · Cabeceos y esquivas', 'Cabeceo hacia afuera', 'inicial',    'Saca la cabeza de la línea hacia el lado de afuera del golpe, girando hombros y cadera. El movimiento es corto.'),
  ('estrategia', 'Defensa · Cabeceos y esquivas', 'Cabeceo hacia adentro', 'intermedio', 'Mueve la cabeza hacia el lado de adentro del golpe, con la mano contraria arriba. Quedas listo para golpear al cuerpo.'),
  ('estrategia', 'Defensa · Cabeceos y esquivas', 'Cabeceo en U',         'intermedio', 'Pasa por debajo del gancho dibujando una U: baja con las piernas, no con la espalda, y sal del otro lado.'),
  ('estrategia', 'Defensa · Cabeceos y esquivas', 'Cabeceo bajo la cuerda', 'inicial',  'Con una cuerda tendida a la altura de los hombros, avanza pasando la cabeza de un lado al otro por debajo.'),
  ('estrategia', 'Defensa · Cabeceos y esquivas', 'Esquiva hacia atrás',  'avanzado',   'Lleva el peso al pie de atrás para que el golpe quede corto, y regresa enseguida con el tuyo.'),
  ('estrategia', 'Defensa · Cabeceos y esquivas', 'Agacharse',            'inicial',    'Flexiona las rodillas para que el golpe pase por arriba, con la vista en el rival y las manos en guardia.'),
  ('estrategia', 'Defensa · Bloqueos y desvíos', 'Bloqueo alto',          'inicial',    'Recibe el gancho con guante y antebrazo pegados a la cabeza, sin abrir el codo.'),
  ('estrategia', 'Defensa · Bloqueos y desvíos', 'Bloqueo al cuerpo',     'inicial',    'Baja el codo a las costillas girando el torso, sin bajar la mano de la cara.'),
  ('estrategia', 'Defensa · Bloqueos y desvíos', 'Desvío de recto',       'inicial',    'Con la palma, empuja el golpe apenas a un lado. El movimiento es corto y la mano regresa a la guardia.'),
  ('estrategia', 'Defensa · Bloqueos y desvíos', 'Defensa de hombro',     'avanzado',   'Gira el torso para que el recto resbale en el hombro de adelante, con la barbilla protegida.'),
  ('estrategia', 'Defensa · Bloqueos y desvíos', 'Amarre',                'intermedio', 'A corta distancia, controla los brazos del rival para frenar su ataque y recuperar posición.'),
  ('estrategia', 'Defensa · Contragolpe', 'Cabeceo y contragolpe',        'intermedio', 'Cabecea el jab y responde en el mismo movimiento, con recto o gancho.'),
  ('estrategia', 'Defensa · Contragolpe', 'Desvío y recto',               'intermedio', 'Desvía el jab con una mano y responde con el recto antes de que el rival regrese a su guardia.')
) AS t(enfoque, grupo, nombre, nivel, descripcion)
WHERE NOT EXISTS (
  SELECT 1 FROM ejercicio e
  WHERE e.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND e.es_basico AND lower(e.nombre) = lower(t.nombre));

INSERT INTO ejercicio_alias (ejercicio_id, gimnasio_id, nombre)
SELECT e.id, e.gimnasio_id, a.alias FROM ejercicio e JOIN (VALUES
  ('Dominadas agarre prono', 'Pull-up'), ('Dominadas agarre supino', 'Chin-up'), ('Sentadilla en pared', 'Silla en pared'),
  ('Empuje de barra a un brazo', 'Landmine press'), ('Empuje de barra a un brazo', 'Empuje en ángulo'), ('Giros con barra', 'Landmine rotacional'),
  ('Peso muerto', 'Deadlift'), ('Empuje de cadera con barra', 'Hip thrust'), ('Zancadas con peso', 'Desplantes'), ('Patitos', 'Caminata de pato'),
  ('Elevación de talones', 'Pantorrilla'), ('Pivoteo con el pie de adelante', 'Pivot'), ('Entrada y salida', 'In and out'), ('Paso en L', 'L-step'), ('Cambio de guardia', 'Switch'),
  ('Cabeceo hacia afuera', 'Slip por fuera'), ('Cabeceo hacia adentro', 'Slip por dentro'), ('Cabeceo en U', 'Rolado'), ('Cabeceo en U', 'Bob and weave'),
  ('Esquiva hacia atrás', 'Pull back'), ('Agacharse', 'Duck'), ('Desvío de recto', 'Parry'), ('Defensa de hombro', 'Shoulder roll'), ('Amarre', 'Clinch')
) AS a(nombre, alias) ON a.nombre = e.nombre AND e.es_basico
WHERE e.gimnasio_id = '00000000-0000-4000-8000-000000000101'
ON CONFLICT DO NOTHING;
