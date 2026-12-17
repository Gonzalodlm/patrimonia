"use client";

// La cartera de largo plazo, dentro del plan: qué hay adentro, qué ETFs la representan y cuánto
// puede caer en un año malo. Sin jerga: ni volatilidad ni ratio de Sharpe en pantalla.
import { useState } from "react";
import type { DatosGenerados } from "@/motor/generado";
import { retornoCompuesto } from "@/motor/matematica";
import { costoPonderado, peorCaidaUnAnio } from "@/plan/proyecciones";
import { enlaceFicha, terDeReferencia, type ListaEtfs } from "@/plan/etfs";
import { dolares, numero } from "@/lib/formato";
import { BarraMezcla } from "./BarraMezcla";
import { grupos } from "./grupos";
import type { TipoCartera } from "./estado";

interface Props {
  datos: DatosGenerados;
  etfs: ListaEtfs;
  perfil: string;
  tipo: TipoCartera;
  /** Monto de ejemplo para traducir los porcentajes a dólares. */
  monto: number;
  elegidos: Record<string, string>;
  onTipo: (t: TipoCartera) => void;
  onEtf: (clase: string, isin: string) => void;
}

export function SeccionCartera({ datos, etfs, perfil, tipo, monto, elegidos, onTipo, onEtf }: Props) {
  const c = datos.carteras[tipo];
  const cp = c.perfiles[perfil];
  const clases = datos.clases.filter((x) => c.clases.includes(x.id));
  const ter = Object.fromEntries(c.clases.map((id) => [id, terDeReferencia(etfs, id, elegidos[id])]));
  const costo = costoPonderado(cp.pesos, ter);
  const aritNeto = cp.retornoAritmetico - costo;
  const compNeto = retornoCompuesto(aritNeto, cp.volatilidad);
  const caidaPct = peorCaidaUnAnio(100, aritNeto, cp.volatilidad);
  const filas = clases.filter((x) => (cp.pesos[x.id] ?? 0) >= 0.05).sort((a, b) => cp.pesos[b.id] - cp.pesos[a.id]);
  const ocultas = clases.filter((x) => (cp.pesos[x.id] ?? 0) > 0 && (cp.pesos[x.id] ?? 0) < 0.05).length;

  return (
    <div>
      <BarraMezcla pesos={cp.pesos} clases={clases} />

      <p className="mt-6">
        Se espera que crezca unos <span className="tabular text-[var(--tinta)]">{numero(compNeto, 1)}% por año</span> a largo plazo, ya descontado
        lo que cobran los ETFs. En un año malo, de esos que pasan 1 vez cada 20, podría caer{" "}
        <span className="tabular text-[var(--tinta)]">{numero(caidaPct, 0)}%</span> o más
        {monto > 0 ? (
          <>
            : con <span className="tabular">{dolares(monto)}</span> invertidos, serían <span className="tabular">{dolares((monto * caidaPct) / 100)}</span>
          </>
        ) : null}
        . Si esa caída te quitaría el sueño, volvé a tu perfil y elegí uno más conservador.
      </p>

      <p className="mt-6 text-[15px]">
        Abajo va cada tipo de inversión con algunos ETFs de ejemplo. Ninguno es una recomendación: elegí el que te resulte más fácil de
        comprar donde invertís.
      </p>
      <div className="mt-4 space-y-6 text-[var(--tinta)]">
        {grupos.map((g) => {
          const delGrupo = filas.filter((clase) => clase.tipo === g.id);
          if (!delGrupo.length) return null;
          const total = delGrupo.reduce((t, clase) => t + cp.pesos[clase.id], 0);
          return (
            <section key={g.id} aria-label={`${g.nombre}: ${numero(total, 0)}%`}>
              <h3 className="flex items-center justify-between gap-3 text-[15px] font-semibold">
                <span className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-full" style={{ background: g.color }} aria-hidden />
                  {g.nombre}
                </span>
                <span className="tabular">{numero(total, 0)}%</span>
              </h3>
              <ul className="tarjeta mt-2 overflow-hidden">
                {delGrupo.map((clase) => (
                  <FilaClase
                    key={clase.id}
                    nombre={clase.nombre}
                    color={g.color}
                    peso={cp.pesos[clase.id]}
                    monto={(monto * cp.pesos[clase.id]) / 100}
                    opciones={etfs.clases[clase.id]}
                    elegido={elegidos[clase.id]}
                    onElegir={(isin) => onEtf(clase.id, isin)}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {ocultas > 0 && (
        <p className="mt-2 text-[13px]">
          {ocultas === 1 ? "Hay 1 tipo de inversión" : `Hay ${ocultas} tipos de inversión`} con menos de 0,05% que no se muestran.
        </p>
      )}

      <p className="mt-6">Una vez por año, volvé a los porcentajes de arriba: vendé un poco de lo que creció de más y comprá de lo que quedó atrás.</p>

      <details className="group mt-8 border-t border-[var(--linea)] pt-4">
        <summary className="toque w-full cursor-pointer list-none justify-between gap-4 text-[15px] font-medium text-[var(--tinta)] [&::-webkit-details-marker]:hidden">
          Opciones avanzadas
          <span aria-hidden className="text-[20px] leading-none text-[var(--gris)] transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="mt-4 text-[15px]">
          <p>
            La cartera simple tiene dos ETFs: acciones y bonos de todo el mundo. La diversificada reparte entre siete: liquidez, tres tipos de bonos
            de EE.UU., acciones de EE.UU., acciones de otros países desarrollados y oro. Con los supuestos de este año espera rendir un poco más con
            el mismo riesgo, pero es más difícil de armar y de mantener.
          </p>
          <div className="mt-4 flex rounded-[8px] border border-[var(--linea)] p-1 sm:inline-flex" role="radiogroup" aria-label="Tipo de cartera">
            {(["simple", "diversificada"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={tipo === t}
                onClick={() => onTipo(t)}
                className={`min-h-11 flex-1 rounded-[6px] px-4 py-2 text-[15px] sm:flex-none ${tipo === t ? "bg-[var(--marca)] text-[var(--fondo)]" : "text-[var(--gris)] hover:text-[var(--tinta)]"}`}
              >
                {datos.carteras[t].nombre}
              </button>
            ))}
          </div>
        </div>
      </details>
    </div>
  );
}

function FilaClase({
  nombre,
  color,
  peso,
  monto,
  opciones,
  elegido,
  onElegir,
}: {
  nombre: string;
  color: string;
  peso: number;
  monto: number;
  opciones: ListaEtfs["clases"][string] | undefined;
  elegido: string | undefined;
  onElegir: (isin: string) => void;
}) {
  const [abierta, setAbierta] = useState(false);
  const elegidoEtf = opciones?.etfs.find((e) => e.isin === elegido);
  return (
    <li className="border-t border-[var(--linea)] first:border-t-0">
      <button
        type="button"
        onClick={() => setAbierta(!abierta)}
        aria-expanded={abierta}
        className="tabular grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 text-left hover:bg-[var(--fondo-hundido)]"
      >
        <span className="text-[16px] leading-snug">
          {nombre}
          <span className="block text-[14px] text-[var(--gris)]">
            {elegidoEtf ? `${elegidoEtf.ticker} · ${elegidoEtf.emisor}` : opciones?.etfs.length === 1 ? "1 opción de ETF" : `${opciones?.etfs.length ?? 0} opciones de ETF`}
            <span className="ml-1.5 text-[var(--marca)]" aria-hidden>
              {abierta ? "▴" : "▾"}
            </span>
          </span>
        </span>
        <span className="text-right">
          <span className="text-[18px] font-semibold">{numero(peso, 1)}%</span>
          <span className="block text-[14px] text-[var(--gris)]">{dolares(monto)}</span>
        </span>
        <span className="col-span-2 block h-1.5 overflow-hidden rounded-full bg-[var(--fondo-hundido)]" aria-hidden>
          <span className="block h-full rounded-full" style={{ width: `${Math.min(100, peso)}%`, background: color }} />
        </span>
      </button>
      {abierta && opciones && (
        <div className="px-4 pb-5">
          {opciones.nota && <p className="mb-3 max-w-[62ch] text-[14px] leading-[1.55] text-[var(--gris)]">{opciones.nota}</p>}
          <div role="radiogroup" aria-label={`ETFs para ${nombre}`} className="space-y-2">
            {opciones.etfs.map((e) => {
              const activo = e.isin === elegido;
              return (
                <div
                  key={e.isin}
                  className={`flex flex-col gap-2 rounded-[10px] border p-3 sm:flex-row sm:items-center sm:justify-between ${activo ? "border-[var(--tinta)]" : "border-[var(--linea)]"}`}
                >
                  <button type="button" role="radio" aria-checked={activo} onClick={() => onElegir(e.isin)} className="flex min-h-11 w-full items-start gap-3 text-left sm:w-auto">
                    <span aria-hidden className="mt-1 grid size-4 shrink-0 place-items-center rounded-full border border-[var(--gris-claro)]">
                      {activo && <span className="size-2 rounded-full bg-[var(--marca)]" />}
                    </span>
                    <span>
                      <span className="block text-[15px] leading-snug">{e.nombre}</span>
                      <span className="tabular mt-0.5 block text-[13px] text-[var(--gris)]">
                        {e.ticker} ({e.bolsa}) · ISIN {e.isin} · {e.tipo} · {e.politica === "acumula" ? "Acumula" : "Distribuye"} · Costo{" "}
                        {numero(e.ter, 2)}% anual
                      </span>
                    </span>
                  </button>
                  <a
                    href={enlaceFicha(e.isin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="toque shrink-0 pl-7 text-[14px] text-[var(--gris)] underline decoration-[var(--linea)] underline-offset-4 hover:text-[var(--tinta)] sm:pl-0 sm:text-[13px]"
                  >
                    Ver ficha
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </li>
  );
}
