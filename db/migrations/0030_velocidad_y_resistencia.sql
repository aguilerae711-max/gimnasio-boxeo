-- Velocidad de pies y manos y resistencia con trabajo de otras disciplinas, cada uno con su estudio.
-- Los textos y fuentes viven en src/modules/biblioteca/domain/Importancia.ts.
SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);

INSERT INTO ejercicio (id, gimnasio_id, categoria_codigo, grupo, nombre, nivel, dibujo, importancia, sustento, musculos, descripcion, ejecucion, errores_comunes,
                       es_basico, estado, visibilidad, creado_por, formalizado_por, formalizado_en)
SELECT gen_random_uuid(), '00000000-0000-4000-8000-000000000101', t.categoria, t.grupo, t.nombre, t.nivel, t.dibujo, t.importancia, t.sustento, string_to_array(t.musculos, ' '), t.descripcion, t.ejecucion, t.error,
       true, 'formalizado', 'compartido', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000201', now()
FROM (VALUES
  ('velocidad', 'Pies rápidos', 'Desplazamientos por intervalos', 'intermedio', 'desplazamiento', 3, 'desplazamiento', 'pantorrilla cuadriceps gluteo',
   'Moverte a tope en guardia, con pausas cortas.',
   concat_ws(E'\n', 'En guardia, a la señal muévete a toda velocidad.', 'Cambia de dirección sin cruzar los pies.', 'Descansa caminando y repite.'),
   'Erguirse o bajar las manos al cansarse.'),
  ('velocidad', 'Pies rápidos', 'Cuerda a doble giro', 'avanzado', 'cuerda', 2, 'saltos', 'pantorrilla antebrazo cuadriceps',
   'La cuerda pasa dos veces en cada salto.',
   concat_ws(E'\n', 'Salta un poco más alto que lo normal.', 'Gira la cuerda solo con las muñecas.', 'Cae suave sobre la punta y encadena.'),
   'Doblar mucho las rodillas en el aire.'),
  ('velocidad', 'Pies rápidos', 'Saltos en hexágono', 'intermedio', 'hexagono', 2, 'pliometria', 'pantorrilla cuadriceps aductores',
   'Cambios de dirección rápidos sobre la punta.',
   concat_ws(E'\n', 'Párate al centro, con los pies juntos.', 'Salta hacia afuera de un lado y regresa.', 'Recorre los seis lados mirando al frente.', 'Repite en el otro sentido.'),
   'Girar el cuerpo hacia cada lado.'),
  ('velocidad', 'Pies rápidos', 'Escalera con reacción', 'intermedio', 'escalera-reaccion', 2, 'escalera', 'pantorrilla cuadriceps',
   'Pies rápidos mientras los ojos atienden otra cosa.',
   concat_ws(E'\n', 'Avanza por la escalera con pasos cortos.', 'Tu compañero te lanza una pelota sin avisar.', 'Atrápala y regrésala sin perder el paso.'),
   'Mirar los pies en lugar de la pelota.'),
  ('velocidad', 'Manos rápidas', 'Combinación repetida a tope', 'intermedio', 'rafaga', 2, 'repetidos', 'hombro triceps serrato oblicuos',
   'Una sola combinación, muchas veces y a toda velocidad.',
   concat_ws(E'\n', 'Elige una combinación que ya te salga bien.', 'Repítela unos segundos a toda velocidad.', 'Descansa un momento y vuelve a empezar.', 'Termina cuando pierdas la técnica.'),
   'Acortar los golpes para ir más rápido.'),
  ('velocidad', 'Manos rápidas', 'Lanzamiento de balón al frente', 'intermedio', 'balon-frente', 2, 'explosivo_peso', 'pecho triceps hombro gluteo',
   'Empuje rápido de piernas a manos, con balón medicinal.',
   concat_ws(E'\n', 'En guardia, con el balón al pecho.', 'Empuja el piso y extiende los brazos.', 'Suelta el balón lo más rápido que puedas.', 'Recupéralo y cambia de guardia.'),
   'Lanzar solo con los brazos.'),
  ('velocidad', 'Manos rápidas', 'Lanzamiento de balón con giro', 'intermedio', 'balon-giro', 2, 'explosivo_peso', 'oblicuos gluteo hombro abdomen',
   'El giro del recto de atrás y del gancho, con balón medicinal.',
   concat_ws(E'\n', 'De lado a la pared, con el balón junto a la cadera.', 'Gira primero el pie y la cadera.', 'Lanza el balón a la pared al terminar el giro.', 'Haz lo mismo del otro lado.'),
   'Girar la espalda sin mover la cadera.'),
  ('resistencia', 'Otras disciplinas', 'Bicicleta a tope', 'avanzado', 'bici', 3, 'bicicleta', 'cuadriceps gluteo isquios pantorrilla',
   'Del ciclismo: esfuerzos cortos y totales, con pausas suaves.',
   concat_ws(E'\n', 'Calienta pedaleando suave.', 'Pedalea a tope unos 30 segundos.', 'Recupera pedaleando suave y repite.'),
   'Guardarse fuerza en las primeras series.'),
  ('resistencia', 'Otras disciplinas', 'Bicicleta de brazos', 'intermedio', 'bici-brazos', 2, 'brazos_resistencia', 'hombro biceps triceps dorsal',
   'Probado en judo: resistencia de brazos sin golpear.',
   concat_ws(E'\n', 'Siéntate con el eje a la altura del hombro.', 'Gira a tope unos segundos.', 'Afloja, recupera y repite.'),
   'Encoger los hombros.'),
  ('resistencia', 'Otras disciplinas', 'Cuerdas de batalla', 'intermedio', 'cuerdas-batalla', 2, 'cuerdas', 'hombro antebrazo dorsal abdomen',
   'Resistencia de hombros para sostener la guardia y el ritmo.',
   concat_ws(E'\n', 'Rodillas flexionadas y abdomen firme.', 'Sube y baja una mano a la vez, rápido.', 'Mantén las ondas hasta el final de la cuerda.'),
   'Mover la espalda en lugar de los brazos.'),
  ('resistencia', 'Otras disciplinas', 'Series en subida', 'intermedio', 'subida', 2, 'subida', 'gluteo pantorrilla cuadriceps isquios',
   'Del atletismo: fuerza y aire en una pendiente.',
   concat_ws(E'\n', 'Busca una subida moderada.', 'Sube rápido con pasos cortos.', 'Baja caminando y repite.'),
   'Doblarse por la cintura al subir.'),
  ('resistencia', 'Otras disciplinas', 'Carreras cortas repetidas', 'intermedio', 'correr', 2, 'repetidos', 'cuadriceps isquios gluteo pantorrilla',
   'Probado en taekwondo: esfuerzos seguidos con poco descanso.',
   concat_ws(E'\n', 'Marca una distancia corta.', 'Corre a tope hasta la marca.', 'Descansa unos segundos y regresa igual.'),
   'Bajar la velocidad antes de la marca.'),
  ('resistencia', 'Otras disciplinas', 'Respiración con resistencia', 'inicial', 'respira-resistencia', 2, 'respiracion', 'abdomen',
   'Probado en lucha: fortalece los músculos con que jalas aire.',
   concat_ws(E'\n', 'Usa un aparato de resistencia para respirar.', 'Jala aire fuerte y profundo por la boca.', 'Suéltalo despacio y repite sin marearte.'),
   'Respirar tan rápido que te marees.')
) AS t(categoria, grupo, nombre, nivel, dibujo, importancia, sustento, musculos, descripcion, ejecucion, error);

INSERT INTO ejercicio_alias (ejercicio_id, gimnasio_id, nombre)
SELECT e.id, e.gimnasio_id, a.alias FROM ejercicio e JOIN (VALUES
  ('Cuerda a doble giro', 'Dobles de cuerda'),
  ('Cuerda a doble giro', 'Double unders'),
  ('Cuerdas de batalla', 'Battle ropes'),
  ('Bicicleta a tope', 'Assault bike'),
  ('Series en subida', 'Cuestas'),
  ('Lanzamiento de balón con giro', 'Balón medicinal a la pared'),
  ('Saltos en hexágono', 'Hexágono')
) AS a(nombre, alias) ON a.nombre = e.nombre AND e.es_basico
WHERE e.gimnasio_id = '00000000-0000-4000-8000-000000000101';

-- Dos que ya estaban y tienen un respaldo mejor.
UPDATE ejercicio SET importancia = 3, sustento = 'intervalos' WHERE gimnasio_id = '00000000-0000-4000-8000-000000000101' AND es_basico AND nombre = 'Carrera por intervalos';
UPDATE ejercicio SET importancia = 2, sustento = 'escalera' WHERE gimnasio_id = '00000000-0000-4000-8000-000000000101' AND es_basico AND nombre = 'Escalera de agilidad';
