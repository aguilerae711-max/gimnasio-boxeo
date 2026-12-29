import Link from "next/link";
import { redirect } from "next/navigation";
import { puedeVer } from "@/modules/biblioteca/domain/Biblioteca";
import { enfoquePrincipal, ordenarPorDia, planVigente, type Rutina } from "@/modules/biblioteca/domain/Planes";
import { Fecha } from "@/shared/domain/Fecha";
import { datosCalendario } from "../../../_servidor/calendario";
import { casosDeBiblioteca } from "../../../_servidor/contenedor";
import { requerirSesion } from "../../../_servidor/sesion";
import { CalendarioRutinas } from "../../../_ui/CalendarioRutinas";
import { DetalleRutina, FilaRutina } from "../../../_ui/DetalleRutina";
import { Desplegable, Tarjeta, Titulo } from "../../../_ui/piezas";
import { EditorRutina } from "./EditorRutina";

export default async function Rutinas({ searchParams }: { searchParams: Promise<{ editar?: string; guardada?: string }> }) {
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
  const vigente = planVigente(planes, Fecha.hoyEn(sesion.zonaHoraria, new Date()).mes);
  const plan = vigente ? await casos.repositorio.planPorId(sesion.gimnasioId, vigente.id) : null;
  const rutinas = ordenarPorDia(todas, plan?.asignaciones);
  const lector = { esAdministracion: sesion.permisos.includes("biblioteca.formalizar"), coachId: yo.id, accesoCompartido: yo.accesoBiblioteca };
  const disponibles = ejercicios.filter((e) => puedeVer(e, lector)).map((e) => ({ id: e.id, nombre: e.nombre, enfoque: e.categoria, grupo: e.grupo }));
  const { editar, guardada } = await searchParams;
  const enEdicion = editar ? rutinas.find((r) => r.id === editar) : null;
  const inicial: Rutina | null = enEdicion
    ? {
        nombre: enEdicion.nombre,
        descripcion: enEdicion.descripcion,
        bloques: enEdicion.bloques.map((b) => ({
          tipo: b.tipo as Rutina["bloques"][number]["tipo"],
          minutos: b.minutos,
          rounds: b.rounds,
          descripcion: b.descripcion,
          elementos: b.elementos.map((e) => ({ ejercicioId: e.ejercicioId, combinacion: e.combinacion, modalidad: e.modalidad as "individual", detalle: e.detalle })),
        })),
      }
    : null;

  const editor = (
    <Desplegable titulo={enEdicion ? `Editar: ${enEdicion.nombre}` : "Nueva rutina"} abierto={Boolean(enEdicion) || rutinas.length === 0}>
      <p className="mb-3 text-sm text-texto-suave">Lo que harás en un turno de 2 horas. Después la asignas a tus turnos en Mi plan.</p>
      <EditorRutina key={editar ?? "nueva"} id={enEdicion?.id ?? null} inicial={inicial} ejercicios={disponibles} />
      {enEdicion && (
        <Link href="/coach/rutinas" className="mt-3 inline-block text-sm">
          Cancelar y crear una nueva
        </Link>
      )}
    </Desplegable>
  );

  return (
    <>
      <Titulo antetitulo={`Coach ${sesion.nombre}`}>Mis rutinas</Titulo>
      {guardada && <p className="rounded-xl bg-[#132a1f] px-4 py-3 text-sm text-[#6fe0a2]">Rutina guardada.</p>}

      {enEdicion && editor}

      {!enEdicion && calendario.meses.some((m) => m.turnos.length > 0) && (
        <Tarjeta className="px-4!">
          <CalendarioRutinas {...calendario} editar />
        </Tarjeta>
      )}

      {rutinas.length > 0 && (
        <Desplegable titulo="Todas mis rutinas" cuenta={rutinas.length}>
          <ul className="divide-y divide-borde">
            {rutinas.map((r) => (
              <li key={r.id}>
                <FilaRutina nombre={r.nombre} enfoque={enfoquePrincipal(r.bloques)} minutos={r.bloques.reduce((s, b) => s + b.minutos, 0)}>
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

      {!enEdicion && editor}
    </>
  );
}
