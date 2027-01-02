import Link from "next/link";
import { redirect } from "next/navigation";
import { casosDeBiblioteca } from "../../../_servidor/contenedor";
import { requerirSesion } from "../../../_servidor/sesion";
import { TIPO_BLOQUE } from "../../../_ui/formato";
import { BOTON, Titulo } from "../../../_ui/piezas";
import { Cronometro } from "./Cronometro";

/** Cronómetro por rounds; si llega con la rutina del turno, la lleva parte por parte. */
export default async function PaginaCronometro({ searchParams }: { searchParams: Promise<{ rutina?: string; fin?: string; personas?: string }> }) {
  const sesion = await requerirSesion("plan.enviar");
  const casos = casosDeBiblioteca(sesion.permisos, sesion.zonaHoraria);
  const yo = await casos.repositorio.coachDelUsuario(sesion.gimnasioId, sesion.usuarioId);
  if (!yo) redirect("/panel");
  const { rutina: id, fin, personas } = await searchParams;
  const rutina = id ? (await casos.consultas.rutinas(sesion.gimnasioId, yo.id)).find((r) => r.id === id) : null;
  return (
    <>
      <Titulo antetitulo={rutina?.nombre} accion={<Link href="/coach" className={BOTON.discreto}>Volver</Link>}>
        Cronómetro
      </Titulo>
      <Cronometro
        zonaHoraria={sesion.zonaHoraria}
        fin={fin && /^\d{2}:\d{2}$/.test(fin) ? fin : null}
        personas={Math.min(60, Math.max(1, Number.parseInt(personas ?? "", 10) || 8))}
        rutina={
          rutina
            ? rutina.bloques.map((b) => ({
                tipo: b.tipo,
                nombre: TIPO_BLOQUE[b.tipo] ?? b.tipo,
                minutos: b.minutos,
                rounds: b.rounds,
                ejercicios: b.elementos.map((e) => ({ nombre: e.ejercicio ?? e.combinacion ?? "", detalle: e.detalle, equipo: e.equipo })),
              }))
            : null
        }
      />
    </>
  );
}
