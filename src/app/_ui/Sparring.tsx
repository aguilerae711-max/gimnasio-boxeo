import type { FilaSparring } from "@/modules/clientes/infrastructure/SparringPostgres";
import { subirPermiso } from "../(privado)/sparring/acciones";
import { CampoFoto } from "./CampoFoto";
import { Formulario } from "./Formulario";
import { Estado } from "./piezas";

/** Opcional al inscribirse: quien quiere hacer sparring acepta aquí las reglas; el permiso se firma en papel con su coach. */
export function CasillaSparring() {
  return (
    <label className="flex items-start gap-3 rounded-xl bg-tarjeta p-4 text-sm leading-relaxed text-[#c9ccd3]">
      <input type="checkbox" name="sparring" value="si" className="mt-1 h-5 w-5 shrink-0 accent-[#d7263d]" />
      <span>
        <b className="text-texto">Quiero hacer sparring</b> (opcional). Acepto usar careta, protector bucal y guantes de 16 oz, y firmar el permiso con mi coach. Si soy
        menor de edad, lo firma mi madre, padre o tutor.
      </span>
    </label>
  );
}

export function EstadoSparring({ p }: { p: FilaSparring }) {
  if (p.conPermiso) return <Estado valor="activo" texto="con permiso" />;
  return p.pidio ? <Estado valor="pendiente" texto="lo pidió, falta firmar" /> : <Estado valor="baja" texto="sin permiso" />;
}

/** Ver o subir la foto del permiso firmado. */
export function FotoPermiso({ p }: { p: FilaSparring }) {
  return (
    <div className="flex flex-col gap-3">
      {p.conPermiso && (
        <p className="text-sm text-texto-suave">
          <a href={`/api/permisos-sparring/${p.clienteId}`} target="_blank" rel="noreferrer">
            Ver permiso
          </a>{" "}
          · {p.recibido ? "papel entregado" : "falta entregar el papel en la administración"}
        </p>
      )}
      <Formulario accion={subirPermiso} boton={p.conPermiso ? "Cambiar foto" : "Guardar permiso"} variante="secundario">
        <input type="hidden" name="clienteId" value={p.clienteId} />
        <CampoFoto etiqueta="Foto del permiso firmado" name="foto" />
      </Formulario>
    </div>
  );
}
