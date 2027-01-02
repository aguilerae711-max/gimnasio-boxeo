import Link from "next/link";
import { redirect } from "next/navigation";
import { puedeVer } from "@/modules/biblioteca/domain/Biblioteca";
import { valorar } from "@/modules/biblioteca/domain/Importancia";
import { nivelDeRutina } from "@/modules/biblioteca/domain/NivelDeRutina";
import { claveTurno, ordenarPorDia, planVigente, siguienteNombre, type Rutina } from "@/modules/biblioteca/domain/Planes";
import { bloqueDeFuerza, DIAS_DE_FUERZA } from "@/modules/biblioteca/domain/PlanDeFuerza";
import { NOMBRE_DIA } from "@/modules/operacion/domain/Horario";
import { Fecha } from "@/shared/domain/Fecha";
import { datosCalendario } from "../../../_servidor/calendario";
import { casosDeBiblioteca } from "../../../_servidor/contenedor";
import { requerirSesion } from "../../../_servidor/sesion";
import { DetalleRutina, FilaRutina } from "../../../_ui/DetalleRutina";
import { Formulario } from "../../../_ui/Formulario";
import { NivelRutina } from "../../../_ui/NivelRutina";
import { RutinasSugeridas } from "../../../_ui/RutinasSugeridas";
import { BOTON, Desplegable, Titulo } from "../../../_ui/piezas";
import { quitarRutina } from "../../biblioteca/acciones";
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
    datosCalendario(sesion, { coachId: yo.id }),
  ]);
  const mesActual = Fecha.hoyEn(sesion.zonaHoraria, new Date()).mes;
  const vigente = planVigente(planes, mesActual);
  const plan = vigente ? await casos.repositorio.planPorId(sesion.gimnasioId, vigente.id) : await casos.repositorio.plan(sesion.gimnasioId, yo.id, mesActual);
  const rutinas = ordenarPorDia(todas, plan?.asignaciones);
  const lector = { esAdministracion: sesion.permisos.includes("biblioteca.formalizar"), coachId: yo.id, accesoCompartido: yo.accesoBiblioteca };
  const visibles = ejercicios.filter((e) => puedeVer(e, lector));
  const disponibles = visibles.map((e) => ({ id: e.id, nombre: e.nombre, enfoque: e.categoria, grupo: e.grupo, barras: valorar(e).nivel }));
  const barras = new Map(ejercicios.map((e) => [e.id, valorar(e).nivel]));
  const { editar, guardada, sinturno, nueva, sugerida, turno, mes } = await searchParams;
  const enEdicion = editar ? rutinas.find((r) => r.id === editar) : null;
  // "Crear otra para este turno": parte de una copia de la que ya tiene, con el siguiente número.
  const base = enEdicion ?? (nueva ? rutinas.find((r) => r.id === nueva) : null);
  const delTurno = nueva && turno && mes ? calendario.meses.find((m) => m.mes === mes)?.turnos.find((t) => claveTurno(t.dia, t.franjaId) === turno) : null;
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
    <Desplegable titulo={enEdicion ? `Editar: ${enEdicion.nombre}` : "Nueva rutina"} abierto>
      <p className="mb-3 text-sm text-texto-suave">
        {delTurno
          ? `Al guardarla queda en tu turno de cada ${NOMBRE_DIA[delTurno.dia].toLowerCase()} a las ${delTurno.inicio}.${base ? ` Es una copia de ${base.nombre}: cambia los ejercicios que quieras.` : ""}`
          : dia
            ? `Parte del día ${dia.letra} sugerido: cambia lo que quieras y guárdala como tuya.`
            : "Lo que harás en un turno de 2 horas. Mezcla los cuatro pilares para subir su nivel y después ponla en tus turnos, en Mi plan."}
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
      <Titulo antetitulo={`Coach ${sesion.nombre}`}>Rutinas</Titulo>
      {guardada && <p className="rounded-xl bg-[#132a1f] px-4 py-3 text-sm text-[#6fe0a2]">{sinturno ? "Rutina guardada, pero ese turno cambió. Elígela en Mi plan." : "Rutina guardada."}</p>}

      {alFrente && editor}

      {!alFrente && (
        <div className="flex flex-col gap-3 text-[15px] leading-relaxed text-[#c9ccd3]">
          <p>
            Crea tus rutinas y ponles nombre. En <Link href="/coach/plan">Mi plan</Link> las intercalas en tus turnos: mientras más tengas, más variado y completo es el entrenamiento.
          </p>
          <p>
            Cada ejercicio de la <Link href="/biblioteca">Biblioteca</Link> tiene sus barras según lo que aporta al boxeo. Aquí se suman por pilar: así ves el nivel de tu mezcla y qué le falta. Una enfocada en un solo pilar también sirve; intercálala con otra.
          </p>
          <Link href="/coach/rutinas?nueva=vacia" className={`${BOTON.principal} self-start`}>
            Crear rutina
          </Link>
        </div>
      )}

      {!alFrente && rutinas.length > 0 && (
        <ul className="flex flex-col gap-3">
          {rutinas.map((r) => (
            <li key={r.id} className="rounded-2xl border border-borde bg-tarjeta px-4 pt-1">
              <FilaRutina nombre={r.nombre} bloques={r.bloques} destacado={<NivelRutina nivel={nivelDeRutina(r.bloques, barras)} />}>
                <DetalleRutina bloques={r.bloques} />
                <div className="mt-4 flex flex-wrap items-start gap-4">
                  <Link href={`/coach/rutinas?editar=${r.id}`} className={BOTON.secundario}>
                    Editar
                  </Link>
                  <Link href={`/coach/rutinas?nueva=${r.id}`} className={BOTON.secundario}>
                    Copiar y cambiar
                  </Link>
                  <Formulario accion={quitarRutina} boton="Quitar" variante="secundario">
                    <input type="hidden" name="id" value={r.id} />
                  </Formulario>
                </div>
              </FilaRutina>
            </li>
          ))}
        </ul>
      )}

      {!alFrente && <RutinasSugeridas ejercicios={visibles} usar />}

    </>
  );
}
