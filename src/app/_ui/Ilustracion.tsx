import { DIBUJO_POR_NOMBRE, MOVIMIENTO_FIGURA, MOVIMIENTO_PIES, type Cuadro, type Dibujo, type Extra, type Huella } from "./dibujos";
import { caminoArriba, emparejar, emparejarEquipo } from "./movimiento";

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

const SUAVE = "0.4 0 0.4 1";
/** Va del inicio al final, se detiene un momento en cada uno y repite. `rapido`: sin detenerse. */
const ritmo = (rapido: boolean) =>
  rapido
    ? { dur: "1.1s", keyTimes: "0;0.5;1", keySplines: Array(2).fill(SUAVE).join(";"), vaiven: <T,>(a: T, b: T) => [a, b, a].join(";") }
    : { dur: "3.2s", keyTimes: "0;0.16;0.46;0.64;1", keySplines: Array(4).fill(SUAVE).join(";"), vaiven: <T,>(a: T, b: T) => [a, a, b, b, a].join(";") };

/** La persona y su equipo, moviéndose entre dos momentos. null si no se pueden unir. */
function figuraEnMovimiento(de: Cuadro, a: Cuadro, rapido: boolean) {
  const trazos = emparejar(de, a);
  if (!trazos) return null;
  const { vaiven, ...tiempo } = ritmo(rapido);
  const anima = (atributo: string, x: string | number, y: string | number) =>
    x === y ? null : <animate key={atributo} attributeName={atributo} values={vaiven(x, y)} {...tiempo} calcMode="spline" repeatCount="indefinite" />;
  const pares = emparejarEquipo(de.extras, a.extras);
  const equipo = pares?.map(([x, y], i) => {
    if (x.tipo === "linea" && y.tipo === "linea")
      return (
        <path key={i} d={x.d} fill="none" stroke={EQUIPO} strokeWidth={x.ancho} strokeLinecap="round" strokeDasharray={x.punteada ? "2 4" : undefined}>
          {anima("d", x.d, y.d)}
        </path>
      );
    // Discos, aros y cajas solo cambian de lugar.
    if (!("x" in x) || !("x" in y)) return null;
    return (
      <g key={i}>
        <Pieza e={x} />
        {(x.x !== y.x || x.y !== y.y) && (
          <animateTransform attributeName="transform" type="translate" values={vaiven("0 0", `${redondo(y.x - x.x)} ${redondo(y.y - x.y)}`)} {...tiempo} calcMode="spline" repeatCount="indefinite" />
        )}
      </g>
    );
  });
  /** Lo que solo existe en un momento: el golpe del rival, o equipo distinto. */
  const deUnMomento = [de, a].flatMap((c, k) => c.extras.filter((e) => (e.tipo === "flecha" ? e.rival : !pares)).map((e) => ({ e, k })));
  const linea = (parte: "torso" | "cerca" | "lejos") =>
    trazos
      .filter((t) => t.parte === parte)
      .map((t, i) => (
        <polyline key={`${parte}${i}`} points={t.de} fill="none" stroke={parte === "lejos" ? LEJOS : CERCA} strokeWidth={parte === "torso" ? 5 : 3.6} strokeLinecap="round" strokeLinejoin="round">
          {anima("points", t.de, t.a)}
        </polyline>
      ));
  return (
    <>
      {linea("lejos")}
      {linea("torso")}
      <circle cx={de.cabeza[0]} cy={de.cabeza[1]} r="5.5" fill={CERCA}>
        {anima("cx", de.cabeza[0], a.cabeza[0])}
        {anima("cy", de.cabeza[1], a.cabeza[1])}
      </circle>
      {equipo}
      {deUnMomento.map(({ e, k }, i) => (
        <g key={`m${i}`} opacity={k ? 0 : 1}>
          <Pieza e={e} />
          {anima("opacity", k ? 0 : 1, k ? 1 : 0)}
        </g>
      ))}
      {linea("cerca")}
    </>
  );
}

/** Una huella que recorre sus lugares. `turno`: cuál de los dos pies sale primero. */
function PisadaEnMovimiento({ ruta, color, turno, regresa, rapido }: { ruta: Huella[]; color: string; turno: 0 | 1 | null; regresa: boolean; rapido: boolean }) {
  const vuelta = regresa ? [...ruta, ...ruta.slice(0, -1).reverse()] : ruta;
  const n = vuelta.length - 1;
  // Cada paso ocupa su parte del tiempo; dentro de ella, primero un pie y luego el otro. Al final se queda un momento.
  const fin = regresa || vuelta[0].join() === vuelta[n].join() ? 1 : 0.75;
  const [sale, llega] = turno === null ? [0.25, 0.8] : turno === 0 ? [0.1, 0.5] : [0.5, 0.9];
  const momentos: [number, Huella][] = [[0, vuelta[0]]];
  for (let i = 0; i < n; i++) momentos.push([((i + sale) / n) * fin, vuelta[i]], [((i + llega) / n) * fin, vuelta[i + 1]]);
  momentos.push([1, vuelta[n]]);
  const tiempo = { dur: `${rapido ? 1.2 : Math.max(2.4, n * 1.1)}s`, keyTimes: momentos.map(([t]) => Math.round(t * 1000) / 1000).join(";"), repeatCount: "indefinite" };
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={momentos.map(([, h]) => `${redondo(h[0])} ${redondo(h[1])}`).join(";")} {...tiempo} />
      <g>
        <animateTransform attributeName="transform" type="rotate" values={momentos.map(([, h]) => h[2]).join(";")} {...tiempo} />
        <Pisada h={[0, 0, 0]} color={color} antes={false} />
      </g>
    </g>
  );
}

/** El dibujo en movimiento; null si el ejercicio se sostiene y no hay nada que mover. */
function enMovimiento(clave: string, d: Dibujo) {
  if (d.vista === "figura") {
    const propio = Object.hasOwn(MOVIMIENTO_FIGURA, clave) ? MOVIMIENTO_FIGURA[clave] : null;
    const [de, a] = propio ? [propio.de, propio.a] : d.cuadros;
    const persona = a && figuraEnMovimiento(de, a, propio ? Boolean(propio.rapido) : Boolean(d.alterna));
    return persona ? (
      <>
        <line x1="0" y1="76" x2="62" y2="76" stroke="#3a3d46" strokeWidth="1.5" strokeLinecap="round" />
        {persona}
      </>
    ) : null;
  }
  if (d.vista === "pies") {
    const propio = Object.hasOwn(MOVIMIENTO_PIES, clave) ? MOVIMIENTO_PIES[clave] : null;
    const { adelante, atras } = propio ?? d;
    if (adelante.length < 2) return null;
    const regresa = !propio && d.extras.some((e) => e.tipo === "flecha" && e.doble);
    const turno = (k: 0 | 1) => (propio || !d.orden ? null : d.orden[k] === "1" ? 0 : 1);
    return (
      <>
        {d.extras.map((e, i) => (
          <Pieza key={i} e={e} />
        ))}
        {!propio && (
          <>
            <Pisada h={d.adelante[0]} color={ADELANTE} antes />
            <Pisada h={d.atras[0]} color={ATRAS} antes />
          </>
        )}
        <PisadaEnMovimiento ruta={adelante} color={ADELANTE} turno={turno(0)} regresa={regresa} rapido={Boolean(propio?.rapido)} />
        <PisadaEnMovimiento ruta={atras} color={ATRAS} turno={turno(1)} regresa={regresa} rapido={Boolean(propio?.rapido)} />
      </>
    );
  }
  const flechas = d.extras.flatMap((e) => (e.tipo === "flecha" && !e.rival ? [e.d] : []));
  if (!d.cuerpo || !flechas.length) return null;
  return (
    <>
      {d.rival && <circle cx={d.rival[0]} cy={d.rival[1]} r="6" fill="none" stroke="#a3a8b3" strokeWidth="1.8" />}
      {d.extras.map((e, i) => (
        <Pieza key={i} e={e} />
      ))}
      <circle r="6" fill={CERCA}>
        <animateMotion path={caminoArriba(d.cuerpo, flechas)} dur={`${clave === "cabeceo-cuerda" ? 6 : 2.8 * flechas.length}s`} repeatCount="indefinite" />
      </circle>
    </>
  );
}

const MARCO = "h-32 w-auto rounded-xl bg-white/[0.03] p-1";

/** Dibujo de un ejercicio, en movimiento si lo tiene; si no hay dibujo, no ocupa lugar. Quien pidió menos movimiento en su teléfono ve el quieto. */
export function Ilustracion({ clave, nombre }: { clave: string | null | undefined; nombre: string }) {
  const d = DIBUJO_POR_NOMBRE(clave);
  if (!d) return null;
  const dos = d.vista === "figura" && d.cuadros.length > 1;
  const movimiento = enMovimiento(clave!, d);
  return (
    <figure className="w-fit">
      {movimiento && (
        <svg viewBox={d.vista === "figura" ? "-2 -10 66 94" : "0 0 80 84"} className={`${MARCO} motion-reduce:hidden`} role="img" aria-label={`Dibujo de ${nombre}`}>
          {movimiento}
        </svg>
      )}
      <svg viewBox={d.vista === "figura" ? (dos ? "-2 -10 132 94" : "-2 -10 66 94") : "0 0 80 84"} className={movimiento ? `${MARCO} hidden motion-reduce:block` : MARCO} role="img" aria-label={`Dibujo de ${nombre}`}>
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
