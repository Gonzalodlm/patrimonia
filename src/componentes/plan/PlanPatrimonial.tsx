"use client";

import { useMemo, useState } from "react";
import type { DatosGenerados } from "@/motor/generado";
import { armarPlan, type Criterios, type Objetivo, type ResultadoObjetivo, type ResultadoPlan, type Situacion } from "@/plan/patrimonio";
import { carterasResumen } from "@/plan/carterasResumen";
import type { ListaEtfs } from "@/plan/etfs";
import { estadoObjetivos, nombreDeuda, proximosPasos } from "@/plan/pasos";
import { descargarPdf, type ContenidoPdf } from "@/plan/pdf";
import { avisoCorto } from "@/lib/avisos";
import { dolares, fechaLarga, numero, porcentaje } from "@/lib/formato";
import { peorCaidaUnAnio } from "@/plan/proyecciones";
import { GraficoPatrimonio } from "./GraficoPatrimonio";
import { SeccionCartera } from "./Cartera";
import { colorDeGrupo, grupos, pesosPorGrupo } from "./grupos";
import { Suscripcion } from "./Suscripcion";
import type { TipoCartera } from "./estado";

const nombrePrioridad: Record<string, string> = { imprescindible: "Imprescindible", importante: "Importante", deseable: "Deseable" };

interface Props {
  datos: DatosGenerados;
  etfs: ListaEtfs;
  criterios: Criterios;
  perfil: string;
  tipo: TipoCartera;
  elegidos: Record<string, string>;
  situacion: Situacion;
  objetivos: Objetivo[];
  respuestas: Record<string, string>;
  anioActual: number;
  /** Si está configurada la base de mails: sin ella no se muestra el formulario del aviso anual. */
  avisoPorMail: boolean;
  onIrASituacion: () => void;
  onTipo: (t: TipoCartera) => void;
  onEtf: (clase: string, isin: string) => void;
}

export function PlanPatrimonial(props: Props) {
  const { datos, etfs, criterios, perfil, tipo, elegidos, situacion, objetivos, respuestas, anioActual } = props;
  const carteras = useMemo(() => carterasResumen(datos, etfs, tipo, elegidos), [datos, etfs, tipo, elegidos]);
  const plan = useMemo(
    () =>
      armarPlan({
        situacion,
        objetivos,
        perfil,
        perfiles: datos.perfiles.map((p) => p.id),
        carteras,
        criterios,
        respuestasTest: respuestas,
        anioActual,
        inflacion: datos.inflacionEEUU,
      }),
    [situacion, objetivos, perfil, datos, carteras, criterios, respuestas, anioActual],
  );
  const [generandoPdf, setGenerandoPdf] = useState(false);

  if (plan.faltanDatos.length) {
    return (
      <div className="max-w-2xl">
        <h1 className="font-titular text-[40px] leading-tight sm:text-[52px]">Falta un dato.</h1>
        <p className="mt-5 text-[18px] leading-[1.6] text-[var(--gris)]">Para armar tu plan necesitamos {plan.faltanDatos.join(" y ")}.</p>
        <button type="button" onClick={props.onIrASituacion} className="mt-8 w-full rounded-[3px] bg-[var(--tinta)] px-6 py-3.5 text-[16px] text-[var(--fondo)] hover:bg-black sm:w-auto">
          Completar mi situación
        </button>
      </div>
    );
  }

  const nombrePerfil = datos.perfiles.find((p) => p.id === perfil)!.nombre;
  const estadoObj = estadoObjetivos(plan);
  const juntado = plan.juntado;
  const pasos = proximosPasos(plan, situacion).map((p) => p.texto);
  const deudasACancelar = plan.deudas.filter((d) => d.cancelarPrimero);

  const descargar = async () => {
    setGenerandoPdf(true);
    try {
      await descargarPdf(
        contenidoPdf({ datos, etfs, perfil, nombrePerfil, tipo, elegidos, situacion, plan, pasos, carteras }),
      );
    } finally {
      setGenerandoPdf(false);
    }
  };
  let n = 0;
  const numerar = () => String(++n).padStart(2, "0");

  return (
    <div>
      <p className="rotulo">Tu plan</p>
      <h1 className="font-titular mt-3 text-[38px] leading-[1.05] tracking-[-0.015em] sm:text-[56px]">Qué hacer con tu plata, y en qué orden.</h1>

      {/* Resumen de una página */}
      <section className="mt-8 border border-[var(--tinta)] p-4 sm:mt-10 sm:p-8" aria-labelledby="resumen">
        <h2 id="resumen" className="rotulo">
          Resumen
        </h2>
        <dl className="tabular mt-5 grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-4 sm:gap-x-8">
          <Dato titulo="Perfil" valor={nombrePerfil} detalle={`Cartera ${datos.carteras[tipo].nombre.toLowerCase()}`} />
          <Dato titulo="Ahorro por mes" valor={dolares(situacion.ahorroMensual ?? 0)} detalle={plan.sobranteMensual > 1 ? `Te sobran ${dolares(plan.sobranteMensual)}` : undefined} />
          {estadoObj ? <Dato titulo={estadoObj.titulo} valor={estadoObj.valor} detalle={estadoObj.detalle} /> : <Dato titulo="Objetivos" valor="Ninguno cargado" />}
          <Dato
            titulo={`Vas a juntar hasta ${juntado.anio}`}
            valor={dolares(juntado.medio)}
            detalle={`Entre ${dolares(juntado.malo)} y ${dolares(juntado.bueno)}${juntado.usado > 1 ? ". Cuenta lo que usás en tus objetivos" : ""}`}
          />
        </dl>
        <h3 className="mt-8 border-t border-[var(--linea)] pt-6 text-[17px]">Tus próximos pasos</h3>
        <ol className="mt-3 space-y-3">
          {pasos.map((p, i) => (
            <li key={p} className="grid grid-cols-[2rem_1fr] text-[16px] leading-[1.55]">
              <span className="font-titular text-[22px] leading-none">{i + 1}</span>
              <span>{p}</span>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={descargar}
            disabled={generandoPdf}
            className="w-full rounded-[3px] bg-[var(--tinta)] px-5 py-3.5 text-[16px] text-[var(--fondo)] hover:bg-black disabled:opacity-50 sm:w-auto sm:py-3 sm:text-[15px]"
          >
            {generandoPdf ? "Armando el PDF…" : "Descargar mi plan en PDF"}
          </button>
        </div>
      </section>

      {/* Cartera de largo plazo */}
      <Bloque numero={numerar()} titulo="Tu cartera de largo plazo">
        <SeccionCartera
          datos={datos}
          etfs={etfs}
          perfil={perfil}
          tipo={tipo}
          monto={situacion.ahorros || 10000}
          elegidos={elegidos}
          onTipo={props.onTipo}
          onEtf={props.onEtf}
        />
      </Bloque>

      {/* Colchón */}
      <Bloque numero={numerar()} titulo="Colchón primero">
        {plan.colchon.automatico ? (
          plan.colchon.objetivo === null ? (
            <p>
              No cargaste tus gastos por mes, así que no podemos calcular tu fondo de emergencia. Te recomendamos tener entre 3 y 6 meses de
              gastos en liquidez antes de invertir.{" "}
              <button type="button" onClick={props.onIrASituacion} className="text-[var(--tinta)] underline decoration-[var(--linea)] underline-offset-4">
                Cargar mis gastos
              </button>
            </p>
          ) : (
            <>
              <p>
                Antes de invertir, tené {plan.colchon.meses} meses de gastos guardados en liquidez en dólares:{" "}
                <span className="tabular text-[var(--tinta)]">{dolares(plan.colchon.objetivo)}</span>.{" "}
                {plan.colchon.meses === 6
                  ? "Son 6 y no 3 porque en el test dijiste que tus ingresos no son estables."
                  : "Con ingresos estables, alcanza con 3."}
              </p>
              <p className="mt-3">
                {plan.colchon.faltante <= 0
                  ? "Con tus ahorros ya lo tenés completo."
                  : plan.colchon.mesesParaCompletar === null
                    ? `Te faltan ${dolares(plan.colchon.faltante)}.`
                    : `${plan.colchon.conAhorros > 0 ? `Con tus ahorros cubrís ${dolares(plan.colchon.conAhorros)}. ` : ""}Te faltan ${dolares(plan.colchon.faltante)}: con tu ahorro mensual lo completás en ${plan.colchon.mesesParaCompletar} ${plan.colchon.mesesParaCompletar === 1 ? "mes" : "meses"}, y recién después empezás con los objetivos.`}
              </p>
            </>
          )
        ) : (
          <p>Cargaste tu propio fondo de emergencia: va primero, antes que cualquier otro objetivo, y se guarda en liquidez.</p>
        )}
      </Bloque>

      {/* 2. Deudas */}
      {plan.deudas.length > 0 && (
        <Bloque numero={numerar()} titulo="Tus deudas">
          <ul className="space-y-4">
            {plan.deudas.map((d) => (
              <li key={d.deuda.id}>
                <span className="text-[var(--tinta)]">
                  {d.cancelarPrimero ? "Cancelá" : "Seguí pagando normalmente"} {nombreDeuda[d.deuda.tipo]} ({dolares(d.deuda.saldo)}
                  {d.deuda.tasa !== null ? `, ${numero(d.deuda.tasa, 1)}% anual` : ""})
                  {d.cancelarPrimero ? " antes de invertir." : "."}
                </span>{" "}
                {d.motivo}
                {d.pagadoConAhorros > 0 && ` Usá ${dolares(d.pagadoConAhorros)} de tus ahorros para eso.`}
              </li>
            ))}
          </ul>
          {deudasACancelar.length > 0 && plan.mesesAntesDeObjetivos !== null && plan.mesesAntesDeObjetivos > 0 && (
            <p className="mt-4">
              Entre el colchón y estas deudas, tu ahorro de los primeros {plan.mesesAntesDeObjetivos} meses va a eso. Los aportes a tus objetivos
              empiezan después.
            </p>
          )}
          {plan.mesesAntesDeObjetivos === null && (
            <p className="mt-4 text-[var(--tinta)]">
              Con tu ahorro mensual actual no alcanza para cancelar estas deudas. Antes de invertir, conviene revisar tus gastos o
              renegociarlas.
            </p>
          )}
        </Bloque>
      )}

      {/* 3. Objetivos */}
      <Bloque numero={numerar()} titulo="Tus objetivos">
        {plan.objetivos.length === 0 ? (
          <p>
            No cargaste objetivos. Tu ahorro va entero a tu cartera de largo plazo.{" "}
            <button type="button" onClick={props.onIrASituacion} className="text-[var(--tinta)] underline decoration-[var(--linea)] underline-offset-4">
              Agregar objetivos
            </button>
          </p>
        ) : (
          <>
            <p>
              La plata que vas a usar pronto no puede estar en algo que sube y baja mucho. Por eso, cuanto más cerca está un objetivo, más
              prudente es dónde va: lo de menos de 3 años, en liquidez.
            </p>
            <div className="mt-8 space-y-4">
              {plan.objetivos.map((o) => (
                <TarjetaResultado
                  key={o.objetivo.id}
                  r={o}
                  esLaTuya={o.cartera.id === perfil}
                  mezcla={o.cartera.id === "liquidez" ? null : mezclaEnPalabras(datos.carteras[tipo].perfiles[o.cartera.id].pesos, datos.clases)}
                />
              ))}
            </div>
            <p className="mt-6 text-[14px]">La probabilidad sale de simular 500 escenarios de mercado y es aproximada.</p>
          </>
        )}
      </Bloque>

      {/* 4. Si no alcanza */}
      {plan.aporteFaltanteTotal > 1 && (
        <Bloque numero={numerar()} titulo="La plata no alcanza para todo">
          <p>
            Con tu ahorro de {dolares(situacion.ahorroMensual ?? 0)} por mes cubrimos primero lo imprescindible, después lo importante y al
            final lo deseable; dentro de cada grupo, lo que vence antes. Para cubrir todo te faltarían{" "}
            <span className="tabular text-[var(--tinta)]">{dolares(plan.aporteFaltanteTotal)} por mes</span>.
          </p>
          <p className="mt-3">Hay tres caminos, y se pueden combinar: ahorrar más, darle más tiempo a algún objetivo o bajar su monto.</p>
        </Bloque>
      )}
      {plan.sobranteMensual > 1 && plan.objetivos.length > 0 && (
        <p className="mt-6 max-w-[62ch] border-l-2 border-[var(--acento)] pl-5 text-[16px] leading-[1.6]">
          Después de cubrir tus objetivos te sobran <span className="tabular">{dolares(plan.sobranteMensual)}</span> por mes. Si los invertís en
          tu cartera {nombrePerfil.toLowerCase()}, suman a tu patrimonio de largo plazo (ya están incluidos en la proyección de abajo).
        </p>
      )}

      {/* 5. Patrimonio proyectado */}
      <Bloque numero={numerar()} titulo="Tu patrimonio, año a año">
        <p>
          Todo lo que tenés invertido, sumando el colchón y cada objetivo, en dólares de hoy (ya descontada la inflación de EE.UU. de{" "}
          {numero(datos.inflacionEEUU, 1)}% anual). Las bajadas son los años en que usás la plata de un objetivo; el retiro no baja, porque es el capital con el que te retirás.
        </p>
        <div className="mt-6 max-w-none">
          <GraficoPatrimonio puntos={plan.proyeccion} vencimientos={plan.objetivos.filter((o) => o.objetivo.categoria !== "retiro").map((o) => o.objetivo.anio)} />
        </div>
        <p className="mt-4 text-[14px]">
          La banda supone que todas tus carteras suben y bajan al mismo tiempo, así que exagera un poco el rango: es una aproximación
          prudente. No incluye la jubilación del BPS ni de la AFAP, ni tu vivienda.
        </p>
      </Bloque>

      {props.avisoPorMail && (
        <section className="mt-16 border-t border-[var(--linea)] pt-10">
          <Suscripcion />
        </section>
      )}
    </div>
  );
}

/** "Bonos 80%, acciones 15%, inmobiliario y oro 5%": de qué está hecha una cartera, por grupo. */
function mezclaEnPalabras(pesos: Record<string, number>, clases: DatosGenerados["clases"]): string {
  return pesosPorGrupo(pesos, clases)
    .filter((g) => g.peso >= 0.5)
    .sort((x, y) => y.peso - x.peso)
    .map((g) => `${g.nombre.toLowerCase()} ${numero(g.peso, 0)}%`)
    .join(", ");
}

export function contenidoPdf(a: {
  datos: DatosGenerados;
  etfs: ListaEtfs;
  perfil: string;
  nombrePerfil: string;
  tipo: TipoCartera;
  elegidos: Record<string, string>;
  situacion: Situacion;
  plan: ResultadoPlan;
  pasos: string[];
  carteras: ReturnType<typeof carterasResumen>;
}): ContenidoPdf {
  const { datos, plan } = a;
  const c = datos.carteras[a.tipo];
  const cp = c.perfiles[a.perfil];
  const neta = a.carteras[a.perfil];
  const clase = new Map(datos.clases.map((x) => [x.id, x]));
  const hoy = new Date();
  const fechaHoy = fechaLarga(`${hoy.getFullYear()}-${hoy.getMonth() + 1}-${hoy.getDate()}`);
  const colchon = plan.colchon;
  const estadoObj = estadoObjetivos(plan);
  const juntado = plan.juntado;
  const caida = peorCaidaUnAnio(100, neta.retornoAritmetico, neta.volatilidad);
  const filasCartera = c.clases.filter((id) => (cp.pesos[id] ?? 0) >= 0.05).sort((x, y) => cp.pesos[y] - cp.pesos[x]);

  const colchonYDeudas = [
    !colchon.automatico
      ? "Cargaste tu propio fondo de emergencia: va primero y se guarda en liquidez en dólares."
      : colchon.objetivo === null
        ? "No cargaste tus gastos. Antes de invertir, separá entre 3 y 6 meses de gastos en liquidez en dólares."
        : `Tu fondo de emergencia es de ${dolares(colchon.objetivo)} (${colchon.meses} meses de gastos), en liquidez en dólares. ${colchon.faltante > 0 ? `Te faltan ${dolares(colchon.faltante)}${colchon.mesesParaCompletar ? `, que completás en ${colchon.mesesParaCompletar} ${colchon.mesesParaCompletar === 1 ? "mes" : "meses"} con tu ahorro` : ""}.` : "Ya lo tenés cubierto."}`,
    ...plan.deudas.map(
      (d) => `${d.cancelarPrimero ? "Cancelá antes de invertir" : "Seguí pagando normalmente"} ${nombreDeuda[d.deuda.tipo]} (${dolares(d.deuda.saldo)}). ${d.motivo}`,
    ),
  ];

  return {
    titulo: "Tu plan",
    subtitulo: `Perfil ${a.nombrePerfil.toLowerCase()} · cartera ${c.nombre.toLowerCase()} · ${fechaHoy}`,
    nombreArchivo: `plan-patrimonia-${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}.pdf`,
    avisos: `${avisoCorto} Supuestos: ${datos.fuente.nombre}, edición ${datos.fuente.edicion}, con datos al ${fechaLarga(datos.fuente.fechaDatos)}. Los montos están en dólares de hoy: ya descuentan la inflación de EE.UU. (${numero(datos.inflacionEEUU, 1)}% por año).`,
    cifras: [
      { titulo: "Tu perfil", valor: a.nombrePerfil, detalle: `Cartera ${c.nombre.toLowerCase()}` },
      {
        titulo: "Ahorro por mes",
        valor: dolares(a.situacion.ahorroMensual ?? 0),
        detalle: plan.sobranteMensual > 1 ? `Te sobran ${dolares(plan.sobranteMensual)} después de tus objetivos` : undefined,
      },
      estadoObj ? { titulo: estadoObj.titulo, valor: estadoObj.valor, detalle: estadoObj.detalle } : { titulo: "Objetivos", valor: "Ninguno cargado" },
      {
        titulo: `Vas a juntar hasta ${juntado.anio}`,
        valor: dolares(juntado.medio),
        detalle: `Entre ${dolares(juntado.malo)} y ${dolares(juntado.bueno)}${juntado.usado > 1 ? ", contando lo que usás en tus objetivos" : ""}`,
      },
    ],
    secciones: [
      { titulo: "Tus próximos pasos", lista: a.pasos },
      {
        titulo: "Tu cartera de largo plazo",
        parrafos: [
          `Se espera que crezca unos ${porcentaje(neta.retornoCompuesto, 1)} por año a largo plazo, ya descontado lo que cobran los ETFs (no incluye comisiones del broker ni impuestos). En un año malo, de esos que pasan 1 vez cada 20, podría caer ${porcentaje(caida, 0)} o más.`,
        ],
        mezcla: pesosPorGrupo(cp.pesos, datos.clases).map((g) => {
          const grupo = grupos.find((x) => x.id === g.id)!;
          return { nombre: g.nombre, peso: g.peso, color: grupo.color, texto: grupo.textoSobreColor };
        }),
        tabla: {
          columnas: ["Tipo de inversión", "Peso", "ETF"],
          anchos: [3, 0.8, 2.6],
          derecha: [1],
          colores: filasCartera.map((id) => {
            const tipo = clase.get(id)?.tipo;
            return tipo ? colorDeGrupo(tipo) : null;
          }),
          filas: filasCartera.map((id) => {
            const opciones = a.etfs.clases[id]?.etfs ?? [];
            const e = opciones.find((x) => x.isin === a.elegidos[id]);
            // Si la persona no eligió, van las opciones que muestra la web para esa clase.
            const etf = e ? `${e.ticker} (${e.isin})` : opciones.length ? `A elegir: ${opciones.map((x) => x.ticker).join(", ")}` : "Sin opciones cargadas";
            return [clase.get(id)?.nombre ?? id, porcentaje(cp.pesos[id], 0), etf];
          }),
        },
        notas: ["Una vez por año, volvé a estos porcentajes: vendé un poco de lo que más subió y comprá de lo que quedó atrás."],
      },
      { titulo: "Tu colchón y tus deudas", parrafos: colchonYDeudas },
      ...(plan.objetivos.length
        ? [
            {
              titulo: "Tus objetivos",
              parrafos: ["Cuanto más cerca está un objetivo, más prudente es dónde va la plata: lo de menos de 3 años, en liquidez."],
              tarjetas: plan.objetivos.map((o) => {
                const cubierto = o.estado === "cubierto";
                const falta = o.aporteNecesario === null ? null : Math.max(0, o.aporteNecesario - o.aporte);
                const dondeVa =
                  o.cartera.id === "liquidez"
                    ? "Liquidez en dólares"
                    : o.cartera.id === a.perfil
                      ? `Tu cartera de largo plazo (${mezclaEnPalabras(c.perfiles[o.cartera.id].pesos, datos.clases)})`
                      : `Cartera de perfil ${o.cartera.nombre.toLowerCase()} (${mezclaEnPalabras(c.perfiles[o.cartera.id].pesos, datos.clases)})`;
                return {
                  titulo: o.objetivo.nombre || "Objetivo",
                  estado: cubierto ? "Cubierto" : falta === null ? "No queda tiempo" : `Faltan ${dolares(falta)} por mes`,
                  bien: cubierto,
                  subtitulo: `${nombrePrioridad[o.objetivo.prioridad]} · ${dolares(o.objetivo.monto)} de hoy · ${o.objetivo.anio}, dentro de ${o.anios} ${o.anios === 1 ? "año" : "años"}`,
                  datos: [
                    { titulo: "Dónde va", valor: dondeVa },
                    { titulo: "Ahorro por mes", valor: `${dolares(o.aporte)}${o.conAhorros > 0 ? `, más ${dolares(o.conAhorros)} de tus ahorros hoy` : ""}` },
                    { titulo: "Probabilidad de llegar", valor: o.probabilidad >= 0.995 ? "Casi segura" : porcentaje(o.probabilidad * 100, 0) },
                  ],
                  nota: notaObjetivo(o) ?? undefined,
                };
              }),
              notas: [
                ...(plan.aporteFaltanteTotal > 1
                  ? [`Para cubrir todos tus objetivos te faltan ${dolares(plan.aporteFaltanteTotal)} por mes. Podés ahorrar más, darle más tiempo a alguno o bajar su monto.`]
                  : []),
                "La probabilidad sale de simular 500 escenarios de mercado y es aproximada.",
              ],
            },
          ]
        : []),
      {
        titulo: "Tu patrimonio, año a año",
        parrafos: [
          "Todo lo que tenés invertido, sumando el colchón y cada objetivo, en dólares de hoy. Baja en los años en que usás la plata de un objetivo.",
        ],
        grafico: plan.proyeccion,
        tabla: {
          columnas: ["Año", "Edad", "Escenario malo", "Medio", "Bueno"],
          anchos: [1, 1, 1.6, 1.6, 1.6],
          derecha: [1, 2, 3, 4],
          filas: plan.proyeccion
            .filter((p, i, todos) => i % 5 === 0 || i === todos.length - 1)
            .map((p) => [String(p.anio), p.edad ? String(p.edad) : "", dolares(p.malo), dolares(p.medio), dolares(p.bueno)]),
        },
      },
    ],
  };
}

function Dato({ titulo, valor, detalle }: { titulo: string; valor: string; detalle?: string }) {
  return (
    <div>
      <dt className="text-[13px] text-[var(--gris)]">{titulo}</dt>
      <dd className="mt-1 text-[20px] leading-tight sm:text-[22px]">{valor}</dd>
      {detalle && <dd className="mt-1 text-[13px] text-[var(--gris)]">{detalle}</dd>}
    </div>
  );
}

function Bloque({ numero: n, titulo, children }: { numero: string; titulo: string; children: React.ReactNode }) {
  return (
    <section className="mt-12 sm:mt-16">
      <p className="rotulo tabular">{n}</p>
      <h2 className="font-titular mt-2 text-[30px] leading-tight sm:text-[32px]">{titulo}</h2>
      <div className="mt-4 max-w-[68ch] text-[17px] leading-[1.6] text-[var(--gris)]">{children}</div>
    </section>
  );
}

/** Por qué un objetivo no queda cubierto y qué se puede hacer. null si está cubierto. */
function notaObjetivo(r: ResultadoObjetivo): string | null {
  if (r.estado === "cubierto") return null;
  const faltaPorMes = r.aporteNecesario === null ? null : Math.max(0, r.aporteNecesario - r.aporte);
  // Esperar más solo se ofrece si es una espera razonable.
  const esperar = r.aniosExtra !== null && r.aniosExtra > 0 && r.aniosExtra <= 10 ? r.aniosExtra : null;
  if (faltaPorMes === null) return "Después del colchón y las deudas no quedan meses para ahorrar antes de la fecha. Conviene darle más tiempo.";
  if (r.montoAlcanzable < 1) return "Tu ahorro de hoy se usa entero en objetivos que van antes. Para cubrir este, ahorrá más, o bajá el monto o la prioridad de otro objetivo.";
  return `Con lo que ahorrás hoy llegás a unos ${dolares(r.montoAlcanzable)}. Para cubrirlo entero, ahorrá más${esperar ? `, esperá ${esperar} ${esperar === 1 ? "año" : "años"} más` : ""} o bajá el monto.`;
}

function TarjetaResultado({ r, esLaTuya, mezcla }: { r: ResultadoObjetivo; esLaTuya: boolean; mezcla: string | null }) {
  const o = r.objetivo;
  const cubierto = r.estado === "cubierto";
  const faltaPorMes = r.aporteNecesario === null ? null : Math.max(0, r.aporteNecesario - r.aporte);
  return (
    <article className="rounded-[3px] border border-[var(--linea)] p-4 text-[var(--tinta)] sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-titular text-[26px] leading-tight">{o.nombre || "Objetivo"}</h3>
        <p className="tabular text-[15px]">
          {cubierto ? "Cubierto" : faltaPorMes === null ? "No queda tiempo" : `Te faltan ${dolares(faltaPorMes)} por mes`}
        </p>
      </div>
      <p className="tabular mt-1 text-[14px] text-[var(--gris)]">
        {nombrePrioridad[o.prioridad]} · {dolares(o.monto)} de hoy · {o.anio}, dentro de {r.anios} {r.anios === 1 ? "año" : "años"}
      </p>
      <dl className="tabular mt-5 grid grid-cols-2 gap-x-5 gap-y-4 text-[15px] sm:grid-cols-3 sm:gap-x-6">
        <div>
          <dt className="text-[13px] text-[var(--gris)]">Dónde va</dt>
          <dd className="mt-0.5">
            {r.cartera.id === "liquidez" ? "Liquidez en dólares" : esLaTuya ? "Tu cartera de largo plazo" : `Cartera de perfil ${r.cartera.nombre.toLowerCase()}`}
            {mezcla && <span className="block text-[13px] text-[var(--gris)] first-letter:uppercase">{mezcla}</span>}
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-[var(--gris)]">Ahorro para este objetivo</dt>
          <dd className="mt-0.5">
            {dolares(r.aporte)} por mes
            {r.conAhorros > 0 && <span className="block text-[13px] text-[var(--gris)]">más {dolares(r.conAhorros)} de tus ahorros hoy</span>}
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-[var(--gris)]">Probabilidad de llegar</dt>
          <dd className="mt-0.5">{r.probabilidad >= 0.995 ? "Casi segura" : `${numero(r.probabilidad * 100, 0)}%`}</dd>
        </div>
      </dl>
      {!cubierto && (
        <p className="mt-5 border-t border-[var(--linea)] pt-4 text-[15px] leading-[1.6] text-[var(--gris)]">
          {notaObjetivo(r)}
        </p>
      )}
    </article>
  );
}
