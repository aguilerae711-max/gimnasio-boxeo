import Link from "next/link";
import { redirect } from "next/navigation";
import { puedeVer } from "@/modules/biblioteca/domain/Biblioteca";
import { claveTurno, ordenarPorDia, planVigente, siguienteNombre, type Rutina } from "@/modules/biblioteca/domain/Planes";
import { bloqueDeFuerza, DIAS_DE_FUERZA } from "@/modules/biblioteca/domain/PlanDeFuerza";
import { NOMBRE_DIA } from "@/modules/operacion/domain/Horario";
import { Fecha } from "@/shared/domain/Fecha";
import { datosCalendario } from "../../../_servidor/calendario";
import { casosDeBiblioteca } from "../../../_servidor/contenedor";
import { requerirSesion } from "../../../_servidor/sesion";
import { CalendarioRutinas } from "../../../_ui/CalendarioRutinas";
import { DetalleRutina, FilaRutina } from "../../../_ui/DetalleRutina";
import { TurnosSinRutina } from "../../../_ui/PonerRutina";
import { RutinasSugeridas } from "../../../_ui/RutinasSugeridas";
import { Desplegable, Tarjeta, Titulo } from "../../../_ui/piezas";
import { EditorRutina } from "./EditorRutina";

export default async function Rutinas({ searchParams }: { searchParams: Promise<{ editar?: string; guardada?: string; sinturno?: string; nueva?: string; sugerida?: string; turno?: string; mes?: string }> }) {
  const sesion = await requerirSesion("plan.enviar");
  const casos = casosDeBiblioteca(sesion.permisos, sesion.zonaHoraria);
  const yo = await casos.repositorio.coachDelUsuario(sesion.gimnasioId, sesion.usuarioId);
  if (!yo) redirect("/panel");
  const [todas, ejercicios, planes, calendario] = await Promise.all([
    casos.consultas.rutinas(sesion.gimnasioId, yo.id),
    casos.consultas.ejercicios(sesion.gimnasioId),
    casos.consultas.planesDelCoach(sesion.gimnasioId, yo.id),
    datosCalendario(sesion, { coachId: yo.id, conClientes: true }),
  ]);
  const mesActual = Fecha.hoyEn(sesion.zonaHoraria, new Date()).mes;
  const vigente = planVigente(planes, mesActual);
  const plan = vigente ? await casos.repositorio.planPorId(sesion.gimnasioId, vigente.id) : await casos.repositorio.plan(sesion.gimnasioId, yo.id, mesActual);
  if (!vigente && plan) {
    // Aún sin plan aprobado: el coach ve en su calendario lo que lleva elegido.
    calendario.meses.forEach((m) => m.turnos.forEach((t) => (t.rutinaId ??= plan.asignaciones.get(claveTurno(t.dia, t.franjaId)) ?? null)));
    calendario.rutinas = todas;
  }
  const rutinas = ordenarPorDia(todas, plan?.asignaciones);
  const lector = { esAdministracion: sesion.permisos.includes("biblioteca.formalizar"), coachId: yo.id, accesoCompartido: yo.accesoBiblioteca };
  const visibles = ejercicios.filter((e) => puedeVer(e, lector));
  const disponibles = visibles.map((e) => ({ id: e.id, nombre: e.nombre, enfoque: e.categoria, grupo: e.grupo }));
  const { editar, guardada, sinturno, nueva, sugerida, turno, mes } = await searchParams;
  const opciones = rutinas.map((r) => ({ id: r.id, nombre: r.nombre, coachId: yo.id }));
  const enEdicion = editar ? rutinas.find((r) => r.id === editar) : null;
  // "Crear otra para este turno": parte de una copia de la que ya tiene, con el siguiente número.
  const base = enEdicion ?? (nueva ? rutinas.find((r) => r.id === nueva) : null);
  const delTurno = nueva && turno && mes ? calendario.meses.find((m) => m.mes === mes)?.turnos.find((t) => claveTurno(t.dia, t.franjaId) === turno) : null;
  const conMes = calendario.meses.find((m) => m.turnos.some((t) => !t.rutinaId));
  const dia = DIAS_DE_FUERZA.find((d) => d.letra === sugerida);
  const alFrente = Boolean(enEdicion || nueva || dia);
  const inicial: Rutina | null = base
    ? {
        nombre: enEdicion ? base.nombre : siguienteNombre(base.nombre, rutinas.map((r) => r.nombre)),
        descripcion: base.descripcion,
        bloques: base.bloques.map((b) => ({
          tipo: b.tipo as Rutina["bloques"][number]["tipo"],
          minutos: b.minutos,
          rounds: b.rounds,
          descripcion: b.descripcion,
          elementos: b.elementos.map((e) => ({ ejercicioId: e.ejercicioId, combinacion: e.combinacion, modalidad: e.modalidad as "individual", detalle: e.detalle })),
        })),
      }
    : dia
      ? {
          nombre: siguienteNombre("Fuerza 0", rutinas.map((r) => r.nombre)),
          descripcion: "",
          bloques: [{ tipo: "calentamiento", minutos: 15, rounds: null, descripcion: "", elementos: [] }, bloqueDeFuerza(dia, disponibles)],
        }
      : null;

  const editor = (
    <Desplegable titulo={enEdicion ? `Editar: ${enEdicion.nombre}` : "Nueva rutina"} abierto={alFrente || rutinas.length === 0}>
      <p className="mb-3 text-sm text-texto-suave">
        {delTurno
          ? `Al guardarla queda en tu turno de cada ${NOMBRE_DIA[delTurno.dia].toLowerCase()} a las ${delTurno.inicio}.${base ? ` Es una copia de ${base.nombre}: cambia los ejercicios que quieras.` : ""}`
          : dia
            ? `Parte del día ${dia.letra} sugerido: cambia lo que quieras y guárdala como tuya.`
            : "Lo que harás en un turno de 2 horas. Después la eliges en cada turno del calendario."}
      </p>
      <EditorRutina key={editar ?? `${nueva}-${turno}-${sugerida}`} id={enEdicion?.id ?? null} inicial={inicial} ejercicios={disponibles} turno={delTurno && turno && mes ? { clave: turno, mes } : undefined} />
      {alFrente && (
        <Link href="/coach/rutinas" className="mt-3 inline-block text-sm">
          Cancelar
        </Link>
      )}
    </Desplegable>
  );

  return (
    <>
      <Titulo antetitulo={`Coach ${sesion.nombre}`}>Mis rutinas</Titulo>
      {guardada && <p className="rounded-xl bg-[#132a1f] px-4 py-3 text-sm text-[#6fe0a2]">{sinturno ? "Rutina guardada, pero ese turno cambió. Elígela en el calendario." : "Rutina guardada."}</p>}

      {alFrente && editor}

      {!alFrente && conMes && rutinas.length > 0 && (
        <Tarjeta>
          <h2 className="mb-3 font-titulos text-xl font-bold uppercase">Turnos sin rutina</h2>
          <TurnosSinRutina key={conMes.turnos.map((t) => t.rutinaId ?? "-").join()} turnos={conMes.turnos} mes={conMes.mes} opciones={opciones} />
        </Tarjeta>
      )}

      {!alFrente && calendario.meses.some((m) => m.turnos.length > 0) && (
        <Tarjeta className="px-4!">
          <CalendarioRutinas {...calendario} editar opciones={opciones} />
        </Tarjeta>
      )}

      {rutinas.length > 0 && (
        <Desplegable titulo="Todas mis rutinas" cuenta={rutinas.length}>
          <ul className="divide-y divide-borde">
            {rutinas.map((r) => (
              <li key={r.id}>
                <FilaRutina nombre={r.nombre} bloques={r.bloques}>
                  <DetalleRutina bloques={r.bloques} />
                  <Link href={`/coach/rutinas?editar=${r.id}`} className="mt-3 inline-block text-sm">
                    Editar
                  </Link>
                </FilaRutina>
              </li>
            ))}
          </ul>
        </Desplegable>
      )}

      {!alFrente && <RutinasSugeridas ejercicios={visibles} usar />}

      {!alFrente && editor}
    </>
  );
}
