-- 1. La app deja de poder modificar catálogos que solo cambian con una migración.
--    Si alguien lograra usar la conexión de la app, no podría darse permisos nuevos.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON
  rol, permiso, rol_permiso, disciplina, gimnasio, division_peso, pilar, test_def, rubrica_criterio,
  referencia_nivel, golpe, golpe_alias, categoria_ejercicio, meta_test
FROM app_gimnasio;

-- Los roles de las personas se cierran con fecha; nunca se borran.
REVOKE DELETE, TRUNCATE ON usuario_rol FROM app_gimnasio;

-- 2. La app tampoco puede dar, quitar ni cambiar el rol del sistema: solo el dueño de la base.
CREATE FUNCTION proteger_rol_sistema() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF current_user = 'app_gimnasio'
     AND (NEW.rol_codigo = 'superadmin' OR NEW.gimnasio_id IS NULL
          OR (TG_OP = 'UPDATE' AND (OLD.rol_codigo = 'superadmin' OR OLD.gimnasio_id IS NULL))) THEN
    RAISE EXCEPTION 'El rol del sistema no se puede cambiar desde la app';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER usuario_rol_sistema BEFORE INSERT OR UPDATE ON usuario_rol
  FOR EACH ROW EXECUTE FUNCTION proteger_rol_sistema();

-- 3. Al generar un enlace de acceso, los anteriores de esa persona dejan de servir.
ALTER TABLE enlace_acceso ADD COLUMN anulado_en timestamptz;
CREATE INDEX enlace_acceso_por_usuario ON enlace_acceso (usuario_id) WHERE usado_en IS NULL AND anulado_en IS NULL;

-- 4. Aviso de privacidad: qué versión aceptó cada cliente y cuándo. Vacío = todavía no lo acepta.
ALTER TABLE cliente ADD COLUMN privacidad_version text, ADD COLUMN privacidad_aceptada_en timestamptz;

-- Menores de edad: nombre y teléfono de quien autoriza, cifrados por la app.
ALTER TABLE perfil_cliente ADD COLUMN tutor_cifrado text, ADD COLUMN tutor_autorizo_en timestamptz;
