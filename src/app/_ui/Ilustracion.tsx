import { DIBUJO_POR_NOMBRE, type Cuadro, type Extra, type Huella } from "./dibujos";

const ADELANTE = "#ff6b76";
const ATRAS = "#e8b04b";
const CERCA = "#e4e6ea";
const LEJOS = "#6b707c";
const EQUIPO = "#8b909c";
const redondo = (n: number) => Math.round(n * 10) / 10;

/** La punta sigue la dirección de los dos últimos puntos del trazo. */
function Punta({ de, a, color }: { de: [number, number]; a: [number, number]; color: string }) {
  const g = Math.atan2(a[1] - de[1], a[0] - de[0]);
  const p = (ang: number, r: number) => `${redondo(a[0] + r * Math.cos(g + ang))},${redondo(a[1] + r * Math.sin(g + ang))}`;
  return <polygon points={`${p(0, 3)} ${p(2.5, 5)} ${p(-2.5, 5)}`} fill={color} />;
}

function Pieza({ e }: { e: Extra }) {
  switch (e.tipo) {
    case "disco":
      return (
        <g>
          <circle cx={e.x} cy={e.y} r={e.r} fill="#2a2d36" stroke={EQUIPO} strokeWidth="2" />
          {e.r > 4 && <circle cx={e.x} cy={e.y} r="1.5" fill={EQUIPO} />}
        </g>
      );
    case "aro":
      return <circle cx={e.x} cy={e.y} r={e.r} fill="none" stroke={EQUIPO} strokeWidth="2" strokeDasharray={e.punteado ? "3 3" : undefined} />;
    case "caja":
      return <rect x={e.x} y={e.y} width={e.w} height={e.h} rx="2" fill="none" stroke={EQUIPO} strokeWidth="2" />;
    case "linea":
      return <path d={e.d} fill="none" stroke={EQUIPO} strokeWidth={e.ancho} strokeLinecap="round" strokeDasharray={e.punteada ? "2 4" : undefined} />;
    case "flecha": {
      const n = (e.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
      const p = (i: number): [number, number] => [n[i], n[i + 1]];
      const color = e.rival ? "#a3a8b3" : ADELANTE;
      return (
        <g>
          <path d={e.d} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={e.rival ? "3 3" : undefined} />
          <Punta de={p(n.length - 4)} a={p(n.length - 2)} color={color} />
          {e.doble && <Punta de={p(2)} a={p(0)} color={color} />}
        </g>
      );
    }
  }
}

function Persona({ c }: { c: Cuadro }) {
  const trazo = (puntos: string, color: string, ancho: number, i: number) => (
    <polyline key={`${color}${i}`} points={puntos} fill="none" stroke={color} strokeWidth={ancho} strokeLinecap="round" strokeLinejoin="round" />
  );
  return (
    <g>
      {c.lejos.map((p, i) => trazo(p, LEJOS, 3.6, i))}
      {trazo(c.torso, CERCA, 5, 0)}
      <circle cx={c.cabeza[0]} cy={c.cabeza[1]} r="5.5" fill={CERCA} />
      {c.extras.map((e, i) => (
        <Pieza key={i} e={e} />
      ))}
      {c.cerca.map((p, i) => trazo(p, CERCA, 3.6, i))}
    </g>
  );
}

function Pisada({ h: [x, y, giro], color, antes }: { h: Huella; color: string; antes: boolean }) {
  return (
    <g transform={`translate(${redondo(x)} ${redondo(y)}) rotate(${giro})`} opacity={antes ? 0.55 : 1}>
      <path
        d="M0 -8 C 4.5 -8, 4.6 -2, 3.2 1 C 2.6 3, 3 5, 2.6 6.5 C 2 8.6, -2 8.6, -2.6 6.5 C -3 5, -2.6 3, -3.2 1 C -4.6 -2, -4.5 -8, 0 -8 z"
        fill={antes ? "none" : color}
        stroke={color}
        strokeWidth="1.4"
        strokeDasharray={antes ? "2 2" : undefined}
      />
    </g>
  );
}

/** Dibujo de un ejercicio; si no tiene, no ocupa lugar. */
export function Ilustracion({ clave, nombre }: { clave: string | null | undefined; nombre: string }) {
  const d = DIBUJO_POR_NOMBRE(clave);
  if (!d) return null;
  const dos = d.vista === "figura" && d.cuadros.length > 1;
  return (
    <figure className="w-fit">
      <svg viewBox={d.vista === "figura" ? (dos ? "-2 -10 132 94" : "-2 -10 66 94") : "0 0 80 84"} className="h-32 w-auto rounded-xl bg-white/[0.03] p-1" role="img" aria-label={`Dibujo de ${nombre}`}>
        {d.vista === "figura" && (
          <>
            <line x1="0" y1="76" x2={dos ? 128 : 62} y2="76" stroke="#3a3d46" strokeWidth="1.5" strokeLinecap="round" />
            {d.cuadros.map((c, i) => (
              <g key={i} transform={i ? "translate(68 0)" : undefined}>
                <Persona c={c} />
              </g>
            ))}
            {dos && <path d={d.alterna ? "M62 -3 L68 -3 M64 -5 L62 -3 L64 -1 M66 -5 L68 -3 L66 -1" : "M61 -3 L68 -3 M65 -6 L68 -3 L65 0"} fill="none" stroke={EQUIPO} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />}
          </>
        )}
        {d.vista === "pies" && (
          <>
            {d.extras.map((e, i) => (
              <Pieza key={i} e={e} />
            ))}
            {([[d.adelante, ADELANTE, 0], [d.atras, ATRAS, 1]] as const).map(([huellas, color, k]) => (
              <g key={color}>
                {huellas.map((h, i) => (
                  <Pisada key={i} h={h} color={color} antes={i < huellas.length - 1} />
                ))}
                {d.orden && (
                  <text x={huellas.at(-1)![0] + (k ? 12 : -12)} y={huellas.at(-1)![1] + 4} fontSize="11" fontWeight="700" textAnchor="middle" fill={color}>
                    {d.orden[k]}
                  </text>
                )}
              </g>
            ))}
          </>
        )}
        {d.vista === "arriba" && (
          <>
            {d.rival && <circle cx={d.rival[0]} cy={d.rival[1]} r="6" fill="none" stroke="#a3a8b3" strokeWidth="1.8" />}
            {d.extras.map((e, i) => (
              <Pieza key={i} e={e} />
            ))}
            {d.cuerpo?.map(([x, y], i, todos) => (
              <circle key={i} cx={x} cy={y} r="6" fill={i === todos.length - 1 ? CERCA : "none"} stroke={CERCA} strokeWidth="1.5" strokeDasharray={i === todos.length - 1 ? undefined : "2.5 2.5"} />
            ))}
          </>
        )}
      </svg>
      {d.pie && <figcaption className="mt-1 text-xs text-texto-suave">{d.pie}</figcaption>}
    </figure>
  );
}

/** Cómo se hace un ejercicio: dibujo, pasos y el error más común. */
export function ComoSeHace({ e }: { e: { nombre: string; descripcion: string; ejecucion: string | null; erroresComunes: string | null; dibujo: string | null } }) {
  const pasos = e.ejecucion?.split("\n").filter(Boolean) ?? [];
  return (
    <div className="flex flex-col gap-3 text-sm">
      {e.descripcion && <p className="text-[#c9ccd3]">{e.descripcion}</p>}
      <Ilustracion clave={e.dibujo} nombre={e.nombre} />
      {pasos.length > 1 ? (
        <ol className="flex list-decimal flex-col gap-0.5 pl-5 marker:text-texto-suave">
          {pasos.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ol>
      ) : (
        pasos.length === 1 && <p>{pasos[0]}</p>
      )}
      {e.erroresComunes && (
        <p className="text-texto-suave">
          <b className="text-[#f1d9a8]">Evita:</b> {e.erroresComunes.charAt(0).toLowerCase() + e.erroresComunes.slice(1)}
        </p>
      )}
    </div>
  );
}
