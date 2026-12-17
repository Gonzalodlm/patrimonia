import Link from "next/link";
import type { DatosGenerados } from "@/motor/generado";
import { sitio } from "@/lib/sitio";
import { fechaLarga } from "@/lib/formato";
import { GraficoClases } from "./GraficoClases";

function Seccion({ id, rotulo, titulo, children }: { id?: string; rotulo: string; titulo: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-[var(--linea)]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-24">
        <p className="rotulo">{rotulo}</p>
        <h2 className="font-titular mt-3 max-w-[22ch] text-[32px] leading-[1.1] text-[var(--marca)] sm:text-[44px]">{titulo}</h2>
        {children}
      </div>
    </section>
  );
}

const parrafo = "max-w-[62ch] text-[17px] leading-[1.6] text-[var(--gris)] sm:text-[18px]";

// ─── De dónde salen los números (página /metodologia) ───────────────────────────────────────────

export function Numeros({ datos }: { datos: DatosGenerados }) {
  const clases = datos.clases.filter((c) => datos.carteras.diversificada.clases.includes(c.id));
  return (
    <Seccion id="numeros" rotulo="De dónde salen los números" titulo="Una estimación de largo plazo, no un pronóstico del año que viene.">
      <div className="mt-8 grid gap-14 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-5">
          <p className={parrafo}>
            Una vez por año, J.P. Morgan Asset Management, uno de los administradores de inversiones más grandes del mundo, publica
            cuánto espera que rinda cada tipo de inversión en los próximos 10 a 15 años, cuánto puede oscilar y cómo se mueven unas
            respecto de otras.
          </p>
          <p className={parrafo}>
            No dice qué va a pasar el año que viene: nadie lo sabe. Es una estimación para quien invierte a muchos años, y por eso
            sirve para armar una cartera de largo plazo.
          </p>
          <p className={parrafo}>
            Patrimonia usa {clases.length} tipos de inversión que cualquier persona puede comprar con un ETF. En el gráfico está cada
            uno: tocá un punto para ver cuánto se espera que rinda y cuánto puede oscilar.
          </p>
          <p className="max-w-[62ch] text-[15px] leading-[1.6] text-[var(--gris)]">
            Edición {datos.fuente.edicion}, con datos al {fechaLarga(datos.fuente.fechaDatos)}. Los retornos son de índices, sin
            costos: a la hora de invertir hay que restarles lo que cobra el ETF, las comisiones del broker y los impuestos.
            {datos.fuente.url && (
              <>
                {" "}
                <a href={datos.fuente.url} className="underline decoration-[var(--linea)] underline-offset-4 hover:decoration-current" rel="noopener">
                  Ver el informe en la página de J.P. Morgan
                </a>
                .
              </>
            )}
          </p>
        </div>
        <GraficoClases clases={clases} />
      </div>

      <aside className="mt-16 max-w-[62ch] border-l-2 border-[var(--acento)] pl-5">
        <p className="text-[16px] leading-[1.6] text-[var(--gris)]">
          <span className="text-[var(--tinta)]">Todo está en dólares.</span> Si tus gastos son en pesos, el tipo de cambio juega a
          favor o en contra: hay años en que el dólar sube menos que los precios en Uruguay y tus ahorros compran menos. Para la plata
          que vas a gastar pronto en pesos, tenelo en cuenta.
        </p>
      </aside>
    </Seccion>
  );
}

// ─── Cómo funciona ────────────────────────────────────────────────────────

const pasos: [string, string, React.ReactNode][] = [
  [
    "Tu perfil",
    "Diez preguntas simples, como las de un banco: tu edad, para cuándo es la plata y qué harías si tu inversión cae.",
    // Una lista con casillas marcadas.
    <g key="perfil">
      <rect x="10" y="9" width="28" height="30" rx="4" fill="var(--fondo)" stroke="var(--marca)" strokeWidth="2" />
      <path d="M15 18l2.5 2.5 4-4.5M15 27l2.5 2.5 4-4.5" fill="none" stroke="var(--marca)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25 18.5h8M25 27.5h8" stroke="var(--marca)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="35" cy="35" r="5" fill="var(--sol)" />
    </g>,
  ],
  [
    "Tu situación",
    "Cuánto ahorrás por mes, cuánto tenés, tus deudas y lo que querés lograr: un fondo de emergencia, una casa, el retiro.",
    // Una alcancía hecha de monedas apiladas y una meta.
    <g key="situacion">
      <ellipse cx="19" cy="34" rx="8" ry="3" fill="var(--fondo)" stroke="var(--marca)" strokeWidth="2" />
      <path d="M11 34v-5M27 34v-5" stroke="var(--marca)" strokeWidth="2" />
      <ellipse cx="19" cy="29" rx="8" ry="3" fill="var(--fondo)" stroke="var(--marca)" strokeWidth="2" />
      <path d="M11 29v-5M27 29v-5" stroke="var(--marca)" strokeWidth="2" />
      <ellipse cx="19" cy="24" rx="8" ry="3" fill="var(--sol)" stroke="var(--marca)" strokeWidth="2" />
      <path d="M33 38V12" stroke="var(--marca)" strokeWidth="2" strokeLinecap="round" />
      <path d="M33 12h7l-2 3.5 2 3.5h-7" fill="var(--marca)" />
    </g>,
  ],
  [
    "Tu plan",
    "Tu cartera de largo plazo, cuánto ahorrar por mes para cada objetivo y en qué orden. Lo descargás en PDF.",
    // Una línea que sube sobre una barra de cartera.
    <g key="plan">
      <path d="M9 31l9-8 7 5 13-13" fill="none" stroke="var(--marca)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="38" cy="15" r="3.5" fill="var(--sol)" />
      <rect x="9" y="36" width="13" height="4" rx="2" fill="#1f7a55" />
      <rect x="23" y="36" width="11" height="4" rx="2" fill="#3d6a99" />
      <rect x="35" y="36" width="4" height="4" rx="2" fill="#e0a526" />
    </g>,
  ],
];

export function ComoFunciona() {
  return (
    <Seccion id="como-funciona" rotulo="Cómo funciona" titulo="Tres pasos, unos diez minutos.">
      <ol className="mt-12 grid gap-5 sm:grid-cols-3 sm:gap-6">
        {pasos.map(([titulo, texto, dibujo]) => (
          <li key={titulo} className="tarjeta p-5 sm:p-6">
            <svg viewBox="0 0 48 48" className="size-14 rounded-[12px] bg-[var(--menta)]" aria-hidden>
              {dibujo}
            </svg>
            <h3 className="font-titular mt-5 text-[24px] leading-tight text-[var(--tinta)]">{titulo}</h3>
            <p className="mt-2 text-[16px] leading-[1.6] text-[var(--gris)]">{texto}</p>
          </li>
        ))}
      </ol>
      <Link href="/plan" className="mt-10 block w-full rounded-[10px] bg-[var(--marca)] px-6 py-3.5 text-center text-[16px] font-medium text-[var(--fondo)] hover:bg-[var(--marca-oscuro)] sm:mt-12 sm:inline-block sm:w-auto">
        Armar mi plan
      </Link>
    </Seccion>
  );
}

// ─── Quién lo hace ────────────────────────────────────────────────────────

export function QuienLoHace() {
  return (
    <Seccion id="quien" rotulo="Quién lo hace" titulo="Un contador uruguayo, sin nada para venderte.">
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
      <div className="max-w-[62ch] space-y-5 text-[18px] leading-[1.6] text-[var(--gris)]">
        <p>
          Soy Gonzalo Días López. Hice Patrimonia porque en Uruguay mucha gente ahorra en dólares, deja la plata quieta en el banco y
          no sabe por dónde empezar. Además, casi toda la información sobre inversiones viene de alguien con algo que ofrecer.
        </p>
        <p>
          Este sitio es gratis y no tiene socios comerciales: no recibo comisiones de bancos, brokers ni de nadie. Todos los criterios
          los reviso yo, desde el test de perfil hasta cómo se reparte el ahorro. Y{" "}
          {sitio.repositorio ? (
            <a href={sitio.repositorio} className="text-[var(--tinta)] underline decoration-[var(--linea)] underline-offset-4 hover:decoration-current">
              el código es público
            </a>
          ) : (
            "el código es público"
          )}
          , así que podés ver de dónde sale cada número.
        </p>
        {sitio.contacto && (
          <p>
            ¿Encontraste un error o tenés una sugerencia? Escribime a{" "}
            <a href={`mailto:${sitio.contacto}`} className="text-[var(--tinta)] underline decoration-[var(--linea)] underline-offset-4 hover:decoration-current">
              {sitio.contacto}
            </a>
            .
          </p>
        )}
      </div>
      <ul className="tarjeta self-start bg-[var(--menta)] p-5 text-[16px] leading-[1.5] text-[var(--tinta)] sm:p-6" aria-label="Lo que Patrimonia no hace">
        {["No vende productos financieros.", "No recibe comisiones de bancos ni brokers.", "No guarda lo que cargás en el plan.", "No te pide registrarte."].map((t) => (
          <li key={t} className="flex gap-3 border-t border-[rgba(18,55,42,0.12)] py-3 first:border-t-0 first:pt-0 last:pb-0">
            <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-[var(--marca)]" aria-hidden>
              <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t}
          </li>
        ))}
      </ul>
      </div>
    </Seccion>
  );
}

// ─── Preguntas frecuentes ─────────────────────────────────────────────────

export function Preguntas({ datos }: { datos: DatosGenerados }) {
  const preguntas: [string, React.ReactNode][] = [
    [
      "¿De dónde salen los números?",
      <>
        De los supuestos de largo plazo que J.P. Morgan publica una vez por año: cuánto espera que rinda cada tipo de inversión en
        los próximos 10 a 15 años y cuánto puede oscilar. Todo está en dólares. Hoy usamos la edición {datos.fuente.edicion}, con datos
        al {fechaLarga(datos.fuente.fechaDatos)}, y se actualiza cuando sale la próxima. El detalle está en{" "}
        <Link href="/metodologia" className="underline decoration-[var(--linea)] underline-offset-4 hover:decoration-current">
          cómo se calcula
        </Link>
        .
      </>,
    ],
    [
      "¿Qué hacen con mis datos?",
      <>
        Nada: lo que cargás en el plan se guarda solo en tu navegador y no sale de ahí. Si dejás tu mail para recibir avisos, se
        guarda solo el mail. El detalle está en la{" "}
        <Link href="/privacidad" className="underline decoration-[var(--linea)] underline-offset-4 hover:decoration-current">
          página de privacidad
        </Link>
        .
      </>,
    ],
    [
      "¿Necesito mucha plata para empezar?",
      "No. El método es el mismo para USD 1.000 que para USD 100.000. Con montos chicos pesa más lo que cobra el broker por cada compra: comparalo antes de elegir y, si cobra un monto fijo por operación, comprá menos veces y por más plata.",
    ],
    [
      "¿Dónde se compran los ETFs?",
      "A través de un broker o un banco que te dé acceso a las bolsas europeas, donde cotizan los ETFs que listamos. Patrimonia no recomienda ninguno ni tiene acuerdos con ellos. Antes de abrir una cuenta, mirá cuánto cobra, quién custodia tus inversiones y quién lo regula.",
    ],
  ];
  return (
    <Seccion id="preguntas" rotulo="Preguntas frecuentes" titulo="Lo que suelen preguntar.">
      <div className="mt-12 max-w-3xl border-b border-[var(--linea)]">
        {preguntas.map(([pregunta, respuesta]) => (
          <details key={pregunta} className="group border-t border-[var(--linea)]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[18px] sm:text-[19px] [&::-webkit-details-marker]:hidden">
              {pregunta}
              <span aria-hidden className="text-[22px] leading-none text-[var(--gris)] transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="max-w-[62ch] pb-6 text-[17px] leading-[1.6] text-[var(--gris)]">{respuesta}</p>
          </details>
        ))}
      </div>
    </Seccion>
  );
}
