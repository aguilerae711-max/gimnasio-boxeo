-- El gimnasio está en Ciudad Juárez, que en invierno va una hora atrás de la Ciudad de México.
SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);

-- Los eventos ya escritos conservan la hora que se capturó: "18:00" sigue siendo 18:00.
UPDATE publicacion SET
  inicio    = (inicio    AT TIME ZONE 'America/Mexico_City') AT TIME ZONE 'America/Ciudad_Juarez',
  fin       = (fin       AT TIME ZONE 'America/Mexico_City') AT TIME ZONE 'America/Ciudad_Juarez',
  expira_en = (expira_en AT TIME ZONE 'America/Mexico_City') AT TIME ZONE 'America/Ciudad_Juarez'
WHERE gimnasio_id = '00000000-0000-4000-8000-000000000101';

UPDATE gimnasio SET zona_horaria = 'America/Ciudad_Juarez' WHERE id = '00000000-0000-4000-8000-000000000101';
