import datos from "@datos/frontera.json";
import etfs from "@datos/etfs.json";
import criterios from "@datos/criterios-plan.json";
import type { DatosGenerados } from "@/motor/generado";
import type { ListaEtfs } from "@/plan/etfs";
import { armarPlan, type Criterios } from "@/plan/patrimonio";
import { carterasResumen } from "@/plan/carterasResumen";
import { Apertura, Encabezado, type PlanEjemplo } from "@/componentes/landing/Apertura";
import { ComoFunciona, Preguntas, QuienLoHace } from "@/componentes/landing/Secciones";
import { grupos, pesosPorGrupo } from "@/componentes/plan/grupos";
import { AvisoEjemplo } from "@/componentes/AvisoEjemplo";
import { Pie } from "@/componentes/Pie";

const d = datos as DatosGenerados;

/**
 * El plan de ejemplo de la portada: una persona de 35 años, perfil moderado, que ahorra USD 500 por
 * mes para retirarse a los 65. Se calcula al compilar el sitio con el mismo motor que /plan, así
 * que los números siempre siguen a los supuestos del año.
 */
function planDeEjemplo(): PlanEjemplo | null {
  try {
    const perfil = "moderado";
    const nombrePerfil = d.perfiles.find((p) => p.id === perfil)?.nombre;
    if (!nombrePerfil) return null;
    // El año de los supuestos menos uno, como hace /plan antes de leer la fecha del navegador
    // (la portada se arma una sola vez, al compilar, y no puede depender de la fecha del día).
    const anioActual = d.fuente.edicion - 1;
    const edad = 35;
    const ahorroMensual = 500;
    const plan = armarPlan({
      situacion: { edad, ahorroMensual, ingresos: 2500, gastos: 1500, ahorros: 15000, deudas: [] },
      objetivos: [{ id: "retiro", categoria: "retiro", nombre: "Retiro", monto: 300000, anio: anioActual + 65 - edad, prioridad: "imprescindible" }],
      perfil,
      perfiles: d.perfiles.map((p) => p.id),
      carteras: carterasResumen(d, etfs as ListaEtfs, "simple", {}),
      criterios: criterios as Criterios,
      respuestasTest: {},
      anioActual,
      inflacion: d.inflacionEEUU,
    });
    if (plan.faltanDatos.length) return null;
    const mezcla = pesosPorGrupo(d.carteras.simple.perfiles[perfil].pesos, d.clases).map((g) => {
      const grupo = grupos.find((x) => x.id === g.id)!;
      return { nombre: g.nombre, peso: g.peso, color: grupo.color, texto: grupo.textoSobreColor };
    });
    return { edad, perfil: nombrePerfil, ahorroMensual, juntado: plan.juntado.medio, anio: plan.juntado.anio, mezcla };
  } catch {
    return null;
  }
}

export default function Inicio() {
  return (
    <>
      {d.ejemplo && <AvisoEjemplo />}
      <Encabezado />
      <main id="contenido">
        <Apertura ejemplo={planDeEjemplo()} edicion={d.fuente.edicion} />
        <ComoFunciona />
        <QuienLoHace />
        <Preguntas datos={d} />
      </main>
      <Pie fuente={d.fuente} />
    </>
  );
}
