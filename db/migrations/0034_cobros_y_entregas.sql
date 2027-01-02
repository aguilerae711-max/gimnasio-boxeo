-- Cuántas veces el plan cubre un pago (12 mensualidades = un año) y la promoción con la que se cobró.
ALTER TABLE pago
  ADD COLUMN cantidad smallint NOT NULL DEFAULT 1 CHECK (cantidad BETWEEN 1 AND 36),
  ADD COLUMN precio_lista_centavos integer CHECK (precio_lista_centavos > 0),   -- lo que costaba sin promoción; NULL en pagos anteriores
  ADD COLUMN promocion text CHECK (length(promocion) BETWEEN 2 AND 80);

-- Dinero que pasa de mano entre un coach y la administración. El saldo es la suma de todo: comisiones, cobros y esto.
CREATE TABLE entrega_coach (
  id               uuid PRIMARY KEY,
  gimnasio_id      uuid NOT NULL REFERENCES gimnasio(id),
  coach_id         uuid NOT NULL REFERENCES coach(id),
  sentido          text NOT NULL CHECK (sentido IN ('a_administracion', 'a_coach')),
  monto_centavos   integer NOT NULL CHECK (monto_centavos > 0),
  fecha            date NOT NULL,
  estado           text NOT NULL CHECK (estado IN ('reportada', 'confirmada', 'rechazada')),
  nota             text,
  motivo_rechazo   text,
  reportado_por    uuid NOT NULL REFERENCES usuario(id),
  revisado_por     uuid REFERENCES usuario(id),
  creado_en        timestamptz NOT NULL DEFAULT now(),
  CHECK (estado <> 'rechazada' OR motivo_rechazo IS NOT NULL)
);
CREATE INDEX entrega_por_coach ON entrega_coach (coach_id, estado);

-- Los meses ya cuadrados se liquidaron: se anotan para que el saldo empiece bien.
INSERT INTO entrega_coach (id, gimnasio_id, coach_id, sentido, monto_centavos, fecha, estado, nota, reportado_por, revisado_por)
SELECT gen_random_uuid(), c.gimnasio_id, c.coach_id, CASE WHEN c.saldo_centavos < 0 THEN 'a_administracion' ELSE 'a_coach' END,
       abs(c.saldo_centavos), (c.cerrado_en AT TIME ZONE g.zona_horaria)::date, 'confirmada', 'Cuadre de ' || c.mes, c.cerrado_por, c.cerrado_por
FROM cuadre_coach c JOIN gimnasio g ON g.id = c.gimnasio_id WHERE c.saldo_centavos <> 0;

ALTER TABLE entrega_coach ENABLE ROW LEVEL SECURITY;
CREATE POLICY por_gimnasio ON entrega_coach USING (gimnasio_id = gimnasio_actual()) WITH CHECK (gimnasio_id = gimnasio_actual());
REVOKE DELETE ON entrega_coach FROM app_gimnasio;
