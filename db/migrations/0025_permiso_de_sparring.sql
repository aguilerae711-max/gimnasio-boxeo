-- El permiso de sparring pasa de ser una nota en la rutina a un dato de cada cliente.
-- pedido_en: aceptó las reglas al inscribirse. foto: permiso firmado que sube su coach. recibido: la administración ya tiene el papel.
CREATE TABLE permiso_sparring (
  cliente_id    uuid PRIMARY KEY REFERENCES cliente(id),
  gimnasio_id   uuid NOT NULL REFERENCES gimnasio(id),
  pedido_en     timestamptz,
  foto_ruta     text,
  foto_en       timestamptz,
  foto_por      uuid REFERENCES usuario(id),
  recibido_en   timestamptz,
  recibido_por  uuid REFERENCES usuario(id),
  CHECK ((foto_ruta IS NULL) = (foto_en IS NULL) AND (foto_ruta IS NULL) = (foto_por IS NULL)),
  CHECK ((recibido_en IS NULL) = (recibido_por IS NULL)),
  CHECK (recibido_en IS NULL OR foto_ruta IS NOT NULL)
);
CREATE INDEX permiso_sparring_por_gimnasio ON permiso_sparring (gimnasio_id);

ALTER TABLE permiso_sparring ENABLE ROW LEVEL SECURITY;
CREATE POLICY por_gimnasio ON permiso_sparring USING (gimnasio_id = gimnasio_actual()) WITH CHECK (gimnasio_id = gimnasio_actual());
REVOKE DELETE, TRUNCATE ON permiso_sparring FROM app_gimnasio;

-- Las advertencias salen de la rutina y del ejercicio.
SELECT set_config('app.gimnasio_id', '00000000-0000-4000-8000-000000000101', true);
UPDATE rutina_bloque SET descripcion = ''
WHERE gimnasio_id = '00000000-0000-4000-8000-000000000101'
  AND descripcion = 'Sparring solo si tu coach te lo indica, con careta, protector bucal y guantes de 16 oz. Menores, solo con permiso firmado de su tutor. Los demás, costal.';
UPDATE ejercicio SET descripcion = 'Práctica controlada en el ring con un compañero.'
WHERE gimnasio_id = '00000000-0000-4000-8000-000000000101'
  AND descripcion = 'Práctica controlada en el ring con careta, protector bucal y guantes de 16 oz, solo cuando tu coach lo indique.';
