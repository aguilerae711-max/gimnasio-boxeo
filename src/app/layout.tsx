import type { Metadata } from "next";
import localFont from "next/font/local";
import { marcaDe } from "./_servidor/marca";
import "./globals.css";

// La marca sale de la base: nada se congela con los datos del momento de compilar.
export const dynamic = "force-dynamic";

// Las letras van en el proyecto: así compilar no depende de que Google Fonts responda.
const titulos = localFont({
  variable: "--font-titulos",
  src: [
    { path: "./_letras/barlow-condensed-700.woff2", weight: "700" },
    { path: "./_letras/barlow-condensed-800.woff2", weight: "800" },
  ],
});
const texto = localFont({ variable: "--font-texto", src: "./_letras/inter-variable.woff2", weight: "100 900" });
const gotica = localFont({ variable: "--font-gotica", src: "./_letras/grenze-gotisch-variable.woff2", weight: "100 900" });

export async function generateMetadata(): Promise<Metadata> {
  const marca = await marcaDe();
  return {
    title: { default: marca.nombre, template: `%s · ${marca.nombre}` },
    description: [marca.eslogan, marca.lema].filter(Boolean).join(". ") || undefined,
    icons: marca.logo ? { icon: marca.logo, apple: marca.logo } : undefined,
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${titulos.variable} ${texto.variable} ${gotica.variable} antialiased`}>{children}</body>
    </html>
  );
}
