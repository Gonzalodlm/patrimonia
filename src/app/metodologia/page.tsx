import type { Metadata } from "next";
import datos from "@datos/frontera.json";
import type { DatosGenerados } from "@/motor/generado";
import { Encabezado } from "@/componentes/landing/Apertura";
import { Numeros } from "@/componentes/landing/Secciones";
import { Explicacion } from "@/componentes/plan/Explicacion";
import { AvisoEjemplo } from "@/componentes/AvisoEjemplo";
import { Pie } from "@/componentes/Pie";

export const metadata: Metadata = {
  title: "Cómo se calcula · Patrimonia",
  description: "De dónde salen los números de Patrimonia: los supuestos de J.P. Morgan, la frontera eficiente y el ratio de Sharpe.",
};

const d = datos as DatosGenerados;

export default function Metodologia() {
  return (
    <>
      {d.ejemplo && <AvisoEjemplo />}
      <Encabezado />
      <main id="contenido">
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-8 sm:pt-12">
          <Explicacion datos={d} />
        </div>
        <Numeros datos={d} />
      </main>
      <Pie fuente={d.fuente} />
    </>
  );
}
