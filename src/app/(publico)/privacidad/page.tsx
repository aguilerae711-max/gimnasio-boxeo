import { AVISO, RESPONSABLE } from "@/modules/clientes/domain/AvisoDePrivacidad";
import { marcaDe } from "../../_servidor/marca";
import { PaginaCorta } from "../../_ui/MarcaGimnasio";
import { Titulo } from "../../_ui/piezas";

export const metadata = { title: "Aviso de privacidad" };

export default async function Privacidad() {
  const marca = await marcaDe();
  return (
    <PaginaCorta>
      <Titulo>Aviso de privacidad</Titulo>
      <p className="text-[15px] leading-relaxed text-[#c9ccd3]">
        Responde por tus datos: {RESPONSABLE.nombre ?? marca.nombre}.{" "}
        {RESPONSABLE.domicilio ? `Domicilio: ${RESPONSABLE.domicilio}. ` : ""}
        {RESPONSABLE.contacto ? `Contacto: ${RESPONSABLE.contacto}.` : "Pide el domicilio y el contacto para estos temas en la administración."}
      </p>
      {AVISO.map((s) => (
        <section key={s.titulo} className="flex flex-col gap-2">
          <h2 className="font-titulos text-xl font-bold uppercase">{s.titulo}</h2>
          {s.parrafos.map((p) => (
            <p key={p} className="text-[15px] leading-relaxed text-[#c9ccd3]">
              {p}
            </p>
          ))}
        </section>
      ))}
    </PaginaCorta>
  );
}
