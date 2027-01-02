-- Equipo del que hay poco. El cronómetro lo usa para repartir al grupo por estaciones; lo que no está aquí no tiene límite.
CREATE TABLE equipo (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gimnasio_id  uuid NOT NULL REFERENCES gimnasio(id),
  nombre       text NOT NULL CHECK (length(nombre) BETWEEN 2 AND 40),
  cantidad     smallint NOT NULL CHECK (cantidad BETWEEN 1 AND 50),
  UNIQUE (gimnasio_id, nombre),
  UNIQUE (gimnasio_id, id)
);
ALTER TABLE equipo ENABLE ROW LEVEL SECURITY;
CREATE POLICY por_gimnasio ON equipo USING (gimnasio_id = gimnasio_actual()) WITH CHECK (gimnasio_id = gimnasio_actual());

ALTER TABLE ejercicio ADD COLUMN equipo_id uuid, ADD FOREIGN KEY (gimnasio_id, equipo_id) REFERENCES equipo (gimnasio_id, id);

SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);

INSERT INTO equipo (gimnasio_id, nombre, cantidad) VALUES
  ('00000000-0000-4000-8000-000000000101', 'Barra de pesas', 1),
  ('00000000-0000-4000-8000-000000000101', 'Barra de dominadas', 1);

UPDATE ejercicio e SET equipo_id = q.id FROM equipo q
WHERE e.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND q.gimnasio_id = e.gimnasio_id AND q.nombre = 'Barra de dominadas'
  AND (e.grupo = 'Barra de dominadas' OR e.nombre = 'Colgado en barra');

UPDATE ejercicio e SET equipo_id = q.id FROM equipo q
WHERE e.gimnasio_id = '00000000-0000-4000-8000-000000000101' AND q.gimnasio_id = e.gimnasio_id AND q.nombre = 'Barra de pesas'
  AND e.nombre IN ('Empuje de barra a un brazo', 'Empuje de barra con giro de cadera', 'Giros con barra', 'Sentadilla con peso', 'Peso muerto', 'Peso muerto rumano',
                   'Empuje de cadera con barra', 'Remo con barra', 'Remo explosivo desde el piso', 'Press de banca', 'Press de banca agarre cerrado', 'Press militar con barra');
