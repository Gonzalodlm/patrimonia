import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { urlSitio } from "@/lib/sitio";
import "./globals.css";

// Titulares en Fraunces (serif con carácter, acentos bien puestos) y texto en Inter, que tiene
// números de igual ancho para que las cifras se alineen.
const titular = Fraunces({ subsets: ["latin"], weight: ["500", "600"], variable: "--fuente-titular", display: "swap" });
const texto = Inter({ subsets: ["latin"], variable: "--fuente-texto", display: "swap" });

const descripcion = "Una guía gratuita y de código abierto para armar una cartera de inversión a largo plazo y un plan para tu patrimonio.";

export const metadata: Metadata = {
  metadataBase: new URL(urlSitio()),
  title: "Patrimonia",
  description: descripcion,
  openGraph: { title: "Patrimonia", description: descripcion, locale: "es_UY", type: "website", siteName: "Patrimonia" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-UY" className={`${titular.variable} ${texto.variable} h-full antialiased`}>
      <body className="min-h-full">
        <a
          href="#contenido"
          className="sr-only rounded-[10px] bg-[var(--marca)] px-4 py-2 text-[var(--fondo)] focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Saltar al contenido
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
