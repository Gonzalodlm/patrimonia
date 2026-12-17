import Link from "next/link";
import { dolares, numero } from "@/lib/formato";

/** `enPlan`: dentro de /plan no se muestra el botón "Armar mi plan", porque ya estás ahí. */
export function Encabezado({ enPlan = false }: { enPlan?: boolean }) {
  return (
    <header className="border-b border-[var(--linea)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-8 sm:py-4">
        <Link href="/" className="toque font-titular gap-2 text-[24px] leading-none text-[var(--marca)]">
          <Marca />
          Patrimonia
        </Link>
        <nav className="flex items-center gap-5 text-[15px] sm:gap-6">
          <Link href="/#como-funciona" className="hidden text-[var(--gris)] hover:text-[var(--tinta)] md:inline">
            Cómo funciona
          </Link>
          <Link href="/metodologia" className={enPlan ? "toque text-[var(--gris)] hover:text-[var(--tinta)]" : "hidden text-[var(--gris)] hover:text-[var(--tinta)] sm:inline"}>
            Cómo se calcula
          </Link>
          <Link href="/#preguntas" className="hidden text-[var(--gris)] hover:text-[var(--tinta)] md:inline">
            Preguntas
          </Link>
          {!enPlan && (
            <Link href="/plan" className="toque rounded-[10px] bg-[var(--marca)] px-4 text-[var(--fondo)] hover:bg-[var(--marca-oscuro)]">
              Armar mi plan
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

/** Pequeño símbolo de la marca: tres barras que crecen, en el verde y el sol. */
function Marca() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden>
      <rect x="2" y="13" width="5" height="9" rx="1.5" fill="var(--marca)" opacity="0.45" />
      <rect x="9.5" y="8" width="5" height="14" rx="1.5" fill="var(--marca)" opacity="0.75" />
      <rect x="17" y="2" width="5" height="20" rx="1.5" fill="var(--marca)" />
      <circle cx="19.5" cy="4.5" r="2.5" fill="var(--sol)" />
    </svg>
  );
}

/** Un plan de ejemplo calculado con el mismo motor que usa /plan, para mostrar en la portada. */
export interface PlanEjemplo {
  edad: number;
  perfil: string;
  ahorroMensual: number;
  juntado: number;
  anio: number;
  mezcla: { nombre: string; peso: number; color: string; texto: string }[];
}

export function Apertura({ ejemplo, edicion }: { ejemplo: PlanEjemplo | null; edicion: number }) {
  const chips = ["Gratis", "Sin registrarte", "Código abierto", `Supuestos J.P. Morgan ${edicion}`];
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-8 pb-14 sm:px-8 sm:pt-12 sm:pb-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:pt-20">
      <div className="max-w-[40rem]">
        <h1 className="font-titular text-[40px] leading-[1.05] text-[var(--marca)] sm:text-[58px]">Tu plata, con un plan de largo plazo.</h1>
        <p className="mt-6 text-[18px] leading-[1.6] text-[var(--gris)] sm:mt-7 sm:text-[19px]">
          Contestás unas preguntas, contás cuánto ahorrás y para qué, y Patrimonia te arma una cartera y un plan para llegar. Con los
          supuestos que J.P. Morgan publica cada año.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-9">
          <Link
            href="/plan"
            className="block w-full rounded-[10px] bg-[var(--marca)] px-6 py-3.5 text-center text-[16px] font-medium text-[var(--fondo)] hover:bg-[var(--marca-oscuro)] sm:inline-block sm:w-auto"
          >
            Armar mi plan
          </Link>
          <span className="text-[14px] text-[var(--gris)]">Unos diez minutos. Patrimonia no guarda lo que cargás.</span>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Lo que tenés que saber">
          {chips.map((c) => (
            <li key={c} className="chip chip-neutro font-medium">
              <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {c}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[14px] text-[var(--gris)]">Es una herramienta educativa: no es asesoramiento financiero.</p>
      </div>
      {ejemplo && <TarjetaEjemplo e={ejemplo} />}
    </section>
  );
}

function TarjetaEjemplo({ e }: { e: PlanEjemplo }) {
  const partes = e.mezcla.filter((p) => p.peso >= 0.5);
  return (
    <figure className="tarjeta relative p-5 shadow-[0_20px_50px_-30px_rgba(18,55,42,0.45)] sm:p-7">
      <figcaption className="flex items-center justify-between gap-3">
        <span className="text-[14px] font-semibold text-[var(--marca)]">Plan de ejemplo</span>
        <span className="chip chip-neutro">Perfil {e.perfil.toLowerCase()}</span>
      </figcaption>
      <p className="mt-5 text-[15px] text-[var(--gris)]">
        {e.edad} años, ahorra {dolares(e.ahorroMensual)} por mes para el retiro
      </p>
      <p className="font-titular tabular mt-2 text-[40px] leading-none text-[var(--tinta)] sm:text-[48px]">
        <span className="bg-[linear-gradient(transparent_62%,rgba(242,182,48,0.45)_62%)]">{dolares(e.juntado)}</span>
      </p>
      <p className="mt-2 text-[15px] text-[var(--gris)]">juntaría hasta {e.anio}, en el escenario medio y en dólares de hoy</p>

      <div className="mt-7 flex h-3 w-full gap-[3px] overflow-hidden rounded-full" role="img" aria-label={`Cartera: ${partes.map((p) => `${p.nombre} ${numero(p.peso, 0)}%`).join(", ")}`}>
        {partes.map((p) => (
          <div key={p.nombre} style={{ flexGrow: p.peso, flexBasis: 0, background: p.color }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] text-[var(--gris)]">
        {partes.map((p) => (
          <li key={p.nombre} className="inline-flex items-center gap-2">
            <span className="inline-block size-2.5 rounded-full" style={{ background: p.color }} aria-hidden />
            {p.nombre} <span className="tabular font-medium text-[var(--tinta)]">{numero(p.peso, 0)}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 border-t border-[var(--linea)] pt-4 text-[13px] leading-[1.5] text-[var(--gris)]">
        Es un ejemplo hecho con la misma cuenta que usa tu plan. El tuyo depende de tus respuestas.
      </p>
    </figure>
  );
}
