"use client";

const LADO_MAXIMO = 2000;

/** Las fotos del celular pesan de más: se achican antes de enviarlas para que siempre pasen. */
async function achicar(campo: HTMLInputElement) {
  const foto = campo.files?.[0];
  if (!foto?.type.startsWith("image/") || foto.size < 1_500_000) return;
  try {
    const imagen = await createImageBitmap(foto, { imageOrientation: "from-image" });
    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(imagen.width * escala);
    lienzo.height = Math.round(imagen.height * escala);
    lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    const chica = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", 0.85));
    // Si mientras tanto eligió otra, no se pisa.
    if (!chica || chica.size >= foto.size || campo.files?.[0] !== foto) return;
    const caja = new DataTransfer();
    caja.items.add(new File([chica], "foto.jpg", { type: "image/jpeg" }));
    campo.files = caja.files;
  } catch {
    // Si el celular no puede achicarla, se envía tal cual.
  }
}

export function CampoFoto({ etiqueta, name }: { etiqueta: string; name: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-[#c9ccd3]">{etiqueta}</span>
      <input
        type="file"
        name={name}
        required
        accept="image/jpeg,image/png,image/webp,application/pdf"
        onChange={(e) => void achicar(e.currentTarget)}
        className="text-sm text-texto-suave file:mr-3 file:min-h-10 file:rounded-lg file:border-0 file:bg-[#2a2d36] file:px-3 file:text-texto"
      />
    </label>
  );
}
