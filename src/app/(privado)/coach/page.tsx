import Link from "next/link";
import { redirect } from "next/navigation";
import { claveTurno, nombreEnDia, planVigente } from "@/modules/biblioteca/domain/Planes";
import { NOMBRE_DIA } from "@/modules/operacion/domain/Horario";
import { Fecha } from "@/shared/domain/Fecha";
import { porVencerDe, situacionDeClientes } from "../../_servidor/clientesDelCoach";
import { casosDeBiblioteca, casosDeOperacion } from "../../_servidor/contenedor";
import { requerirSesion } from "../../_servidor/sesion";
import { Titulo } from "../../_ui/piezas";
import { EnClase } from "./EnClase";

/** Solo lo del momento: el turno que corre, qué toca y quiénes deberían estar. Lo demás está en Clientes y en Mi plan. */
export default async function HoyCoach() {
  const sesion = await requerirSesion();
  if (!sesion.roles.includes("coach")) redirect("/panel");
  const operacion = casosDeOperacion(sesion.permisos, sesion.zonaHoraria);
  const [yo, horario] = await Promise.all([
    operacion.repositorio.coachDelUsuario(sesion.gimnasioId, sesion.usuarioId),
    operacion.repositorio.horario(sesion.gimnasioId),
  ]);
  if (!yo) redirect("/panel");
  const biblioteca = casosDeBiblioteca(sesion.permisos, sesion.zonaHoraria);
  const fecha = Fecha.hoyEn(sesion.zonaHoraria, new Date());
  const hoy = new Date(`${fecha.valor}T12:00:00Z`).getUTCDay();
  const [{ clientes, pago }, planes] = await Promise.all([situacionDeClientes(sesion, yo.id), biblioteca.consultas.planesDelCoach(sesion.gimnasioId, yo.id)]);
  // La rutina sale del plan vigente (el aprobado; si el nuevo está en revisión, el anterior).
  const vigente = planVigente(planes, fecha.mes);
  const plan = vigente ? await biblioteca.repositorio.planPorId(sesion.gimnasioId, vigente.id) : null;
  const turnos = horario.turnosDe(yo.id);
  const deHoy = turnos.filter((t) => t.diaSemana === hoy);
  const idDe = (franjaId: string) => plan?.asignaciones.get(claveTurno(hoy, franjaId));
  const rutinas = await biblioteca.consultas.rutinasPorId(sesion.gimnasioId, [...new Set(deHoy.flatMap((t) => idDe(t.franjaId) ?? []))]);
  const lejos = (d: number) => (d - hoy + 7) % 7 || 7;
  const otro = turnos.toSorted((a, b) => lejos(a.diaSemana) - lejos(b.diaSemana))[0];
  const porVencer = porVencerDe(clientes, pago).length;

  return (
    <>
      <Titulo antetitulo={`Coach ${sesion.nombre.split(" ")[0]}`}>Hoy</Titulo>
      <EnClase
        hoy={fecha.valor}
        zonaHoraria={sesion.zonaHoraria}
        inicial={Date.now()}
        turnos={deHoy.map((t) => {
          const franja = horario.franja(t.franjaId)!;
          const rutina = rutinas.find((r) => r.id === idDe(t.franjaId));
          return {
            inicio: franja.inicio,
            fin: franja.fin,
            rutina: rutina ? { nombre: nombreEnDia(rutina.nombre, hoy), bloques: rutina.bloques } : null,
            clientes: clientes.filter((c) => c.franjaId === t.franjaId && c.estado === "activo").map((c) => c.nombre),
          };
        })}
        despues={otro ? `Sigue ${NOMBRE_DIA[otro.diaSemana].toLowerCase()} · ${horario.franja(otro.franjaId)!.inicio}` : null}
      />
      {porVencer > 0 && (
        <Link href="/coach/clientes" className="text-sm">
          {porVencer === 1 ? "1 membresía por vencer" : `${porVencer} membresías por vencer`} →
        </Link>
      )}
    </>
  );
}
