-- Conexión de solo lectura para el agente de seguimiento (contrato /api/v1).
-- La app guarda solo la huella SHA-256 de cada llave; la llave completa la tiene únicamente quien consulta.
CREATE TABLE llave_conexion (
  id             uuid PRIMARY KEY,
  gimnasio_id    uuid NOT NULL REFERENCES gimnasio(id),
  huella         text NOT NULL UNIQUE CHECK (huella ~ '^[0-9a-f]{64}$'),
  creada_por     uuid NOT NULL REFERENCES usuario(id),
  creada_en      timestamptz NOT NULL,
  expira_en      timestamptz NOT NULL CHECK (expira_en > creada_en AND expira_en <= creada_en + interval '91 days'),
  cancelada_por  uuid REFERENCES usuario(id),
  cancelada_en   timestamptz,
  CHECK ((cancelada_en IS NULL) = (cancelada_por IS NULL))
);
CREATE INDEX llave_conexion_por_gimnasio ON llave_conexion (gimnasio_id) WHERE cancelada_en IS NULL;

ALTER TABLE llave_conexion ENABLE ROW LEVEL SECURITY;
CREATE POLICY por_gimnasio ON llave_conexion USING (gimnasio_id = gimnasio_actual()) WITH CHECK (gimnasio_id = gimnasio_actual());

-- Una llave solo se crea o se cancela: no se borra, no se alarga y no cambia de gimnasio.
REVOKE UPDATE, DELETE, TRUNCATE ON llave_conexion FROM app_gimnasio;
GRANT UPDATE (cancelada_por, cancelada_en) ON llave_conexion TO app_gimnasio;

-- Quien consulta aún no tiene gimnasio elegido: la huella dice cuál es, y nada más.
CREATE FUNCTION llave_de_conexion(p_huella text)
RETURNS TABLE (id uuid, gimnasio_id uuid, zona_horaria text, expira_en timestamptz, cancelada_en timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT l.id, l.gimnasio_id, g.zona_horaria, l.expira_en, l.cancelada_en
  FROM llave_conexion l JOIN gimnasio g ON g.id = l.gimnasio_id
  WHERE l.huella = p_huella AND g.eliminado_en IS NULL
$$;
REVOKE ALL ON FUNCTION llave_de_conexion(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION llave_de_conexion(text) TO app_gimnasio;

-- Cada consulta queda en la auditoría; de ahí sale también el límite por hora.
CREATE INDEX auditoria_consultas_conexion ON auditoria (entidad_id, creado_en) WHERE accion = 'conexion.consulta';
