// Genera el PDF del plan en el navegador. La librería (jsPDF) se carga recién al pedir la descarga.
// Usa la Helvetica que trae jsPDF, que cubre los acentos y la ñ (las letras del sitio pesarían
// cientos de KB más en cada descarga). Los colores son los del sitio: verde de la marca, menta de
// apoyo, amarillo solo para lo que falta, y los colores de los cuatro grupos de la cartera.

export interface Tabla {
  columnas: string[];
  filas: string[][];
  /** Ancho relativo de cada columna. */
  anchos?: number[];
  /** Columnas alineadas a la derecha (números). */
  derecha?: number[];
  /** Color (hex) de un cuadradito al principio de cada fila, en el mismo orden que las filas. */
  colores?: (string | null)[];
}

export interface Cifra {
  titulo: string;
  valor: string;
  detalle?: string;
}

export interface ParteMezcla {
  nombre: string;
  /** Peso en %. */
  peso: number;
  color: string;
  /** Color del texto sobre el bloque. */
  texto: string;
}

export interface TarjetaPdf {
  titulo: string;
  /** Texto a la derecha del título, por ejemplo "Cubierto". */
  estado: string;
  /** true si el estado es bueno (se pinta en verde); si no, va en amarillo oscuro. */
  bien: boolean;
  subtitulo: string;
  datos: { titulo: string; valor: string }[];
  nota?: string;
}

export interface PuntoGrafico {
  anio: number;
  malo: number;
  medio: number;
  bueno: number;
}

export interface SeccionPdf {
  titulo: string;
  parrafos?: string[];
  lista?: string[];
  mezcla?: ParteMezcla[];
  tabla?: Tabla;
  tarjetas?: TarjetaPdf[];
  grafico?: PuntoGrafico[];
  /** Párrafos que van al final de la sección. */
  notas?: string[];
}

export interface ContenidoPdf {
  titulo: string;
  subtitulo: string;
  cifras: Cifra[];
  secciones: SeccionPdf[];
  avisos: string;
  nombreArchivo: string;
}

type Rgb = [number, number, number];
const TINTA: Rgb = [20, 32, 27];
const GRIS: Rgb = [86, 98, 92];
const GRIS_CLARO: Rgb = [135, 145, 140];
const LINEA: Rgb = [225, 231, 227];
const HUNDIDO: Rgb = [231, 242, 236];
const ACENTO: Rgb = [18, 55, 42];
const VERDE: Rgb = [20, 90, 54];
const SOL: Rgb = [242, 182, 48];
const AVISO: Rgb = [122, 82, 0];
const BANDA: Rgb = [214, 234, 223];
const AZUL: Rgb = [18, 55, 42];

const rgb = (hex: string): Rgb => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

/** "123456" → "123 mil"; para los ejes del gráfico. */
function compacto(x: number): string {
  if (x >= 1_000_000) return `${(x / 1_000_000).toLocaleString("es-UY", { maximumFractionDigits: 1 })} M`;
  if (x >= 1000) return `${Math.round(x / 1000).toLocaleString("es-UY")} mil`;
  return String(Math.round(x));
}

export async function descargarPdf(c: ContenidoPdf) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const ancho = 210;
  const alto = 297;
  const margen = 18;
  const util = ancho - margen * 2;
  const pie = 14;
  let y = 0;

  const nuevaPagina = () => {
    doc.addPage();
    y = margen;
  };
  /** Si no entran `mm` más en la página, pasa a la siguiente. */
  const espacio = (mm: number) => {
    if (y + mm > alto - margen - pie) nuevaPagina();
  };
  const fuente = (familia: "helvetica", tam: number, color: Rgb = TINTA, estilo: "normal" | "bold" = "normal") => {
    doc.setFont(familia, estilo);
    doc.setFontSize(tam);
    doc.setTextColor(...color);
  };
  /** Escribe un párrafo que se corta solo al ancho dado. */
  const texto = (t: string, tam: number, color: Rgb = TINTA, opciones: { estilo?: "normal" | "bold"; x?: number; ancho?: number; interlinea?: number } = {}) => {
    fuente("helvetica", tam, color, opciones.estilo);
    const x = opciones.x ?? margen;
    const lineas = doc.splitTextToSize(t, opciones.ancho ?? util - (x - margen) - 1) as string[];
    const salto = opciones.interlinea ?? tam * 0.5;
    for (const l of lineas) {
      espacio(salto);
      doc.text(l, x, y);
      y += salto;
    }
  };
  const altoDeTexto = (t: string, tam: number, anchoCaja: number, interlinea = tam * 0.5) => {
    doc.setFontSize(tam);
    return (doc.splitTextToSize(t, anchoCaja) as string[]).length * interlinea;
  };

  // ─── Portada: barra de acento, marca, título y fecha ───────────────────────
  doc.setFillColor(...ACENTO);
  doc.rect(0, 0, ancho, 3, "F");
  doc.setFillColor(...SOL);
  doc.rect(ancho - margen - 18, 0, 18, 3, "F");
  y = margen + 4;
  fuente("helvetica", 12, ACENTO, "bold");
  doc.text("Patrimonia", margen, y);
  y += 11;
  fuente("helvetica", 24, ACENTO, "bold");
  doc.text(c.titulo, margen, y);
  y += 7;
  texto(c.subtitulo, 9, GRIS);
  y += 6;

  // ─── Cifras del resumen, en cajas ──────────────────────────────────────────
  if (c.cifras.length) {
    const columnas = c.cifras.length >= 4 ? 2 : c.cifras.length;
    const hueco = 4;
    const anchoCaja = (util - hueco * (columnas - 1)) / columnas;
    for (let i = 0; i < c.cifras.length; i += columnas) {
      const fila = c.cifras.slice(i, i + columnas);
      const altoCaja = 8 + 8 + Math.max(...fila.map((f) => (f.detalle ? altoDeTexto(f.detalle, 8, anchoCaja - 10, 3.8) + 1.5 : 0))) + 4;
      espacio(altoCaja);
      fila.forEach((f, k) => {
        const x = margen + k * (anchoCaja + hueco);
        doc.setFillColor(...HUNDIDO);
        doc.roundedRect(x, y, anchoCaja, altoCaja, 1.5, 1.5, "F");
        fuente("helvetica", 8, GRIS);
        doc.text(f.titulo, x + 5, y + 7);
        fuente("helvetica", 14, TINTA, "bold");
        doc.text(f.valor, x + 5, y + 15);
        if (f.detalle) {
          fuente("helvetica", 8, GRIS);
          doc.text(doc.splitTextToSize(f.detalle, anchoCaja - 10) as string[], x + 5, y + 20.5, { lineHeightFactor: 1.35 });
        }
      });
      y += altoCaja + hueco;
    }
    y += 2;
  }

  // ─── Secciones ─────────────────────────────────────────────────────────────
  c.secciones.forEach((s) => {
    // Que el título nunca quede solo al pie de la página.
    espacio(s.tabla || s.grafico || s.tarjetas ? 50 : 26);
    y += 4;
    doc.setDrawColor(...LINEA);
    doc.setLineWidth(0.3);
    doc.line(margen, y, ancho - margen, y);
    y += 7;
    fuente("helvetica", 14, ACENTO, "bold");
    doc.text(s.titulo, margen, y);
    y += 7;

    for (const p of s.parrafos ?? []) {
      texto(p, 10, TINTA, { interlinea: 5 });
      y += 2.5;
    }

    if (s.lista?.length) {
      y += 1;
      s.lista.forEach((item, i) => {
        const alto = altoDeTexto(item, 10, util - 10, 5);
        espacio(alto + 2);
        fuente("helvetica", 11, ACENTO, "bold");
        doc.text(String(i + 1), margen, y + 1);
        const antes = y;
        texto(item, 10, TINTA, { x: margen + 10, interlinea: 5 });
        y = Math.max(y, antes + 5) + 2.5;
      });
    }

    if (s.mezcla?.length) {
      const partes = s.mezcla.filter((p) => p.peso >= 0.05);
      const total = partes.reduce((t, p) => t + p.peso, 0);
      espacio(22);
      y += 1;
      let x = margen;
      const hueco = 0.8;
      const disponible = util - hueco * (partes.length - 1);
      for (const p of partes) {
        const w = (p.peso / total) * disponible;
        doc.setFillColor(...rgb(p.color));
        doc.roundedRect(x, y, w, 8, 1, 1, "F");
        if (p.peso >= 9) {
          fuente("helvetica", 8.5, rgb(p.texto), "bold");
          doc.text(`${Math.round(p.peso)}%`, x + 2.5, y + 5.4);
        }
        x += w + hueco;
      }
      y += 13;
      // Leyenda en una línea.
      x = margen;
      for (const p of partes) {
        const etiqueta = `${p.nombre} ${Math.round(p.peso)}%`;
        fuente("helvetica", 8.5, GRIS);
        const w = doc.getTextWidth(etiqueta) + 9;
        if (x + w > ancho - margen) {
          x = margen;
          y += 5;
        }
        doc.setFillColor(...rgb(p.color));
        doc.roundedRect(x, y - 2.6, 2.8, 2.8, 0.5, 0.5, "F");
        doc.text(etiqueta, x + 4.2, y);
        x += w;
      }
      y += 7;
    }

    if (s.grafico && s.grafico.length > 1) {
      const pts = s.grafico;
      const altoG = 58;
      espacio(altoG + 14);
      y += 2;
      const izq = margen + 14;
      const der = ancho - margen;
      const arriba = y;
      const abajo = y + altoG;
      const maximo = Math.max(...pts.map((p) => p.bueno)) * 1.05 || 1;
      const xDe = (i: number) => izq + (i / (pts.length - 1)) * (der - izq);
      const yDe = (v: number) => abajo - (v / maximo) * (abajo - arriba);
      // Líneas guía y etiquetas del eje.
      const paso = Math.pow(10, Math.floor(Math.log10(maximo / 4)));
      const marca = [1, 2, 2.5, 5, 10].map((m) => m * paso).find((m) => maximo / m <= 5) ?? paso * 10;
      fuente("helvetica", 7, GRIS_CLARO);
      doc.setLineWidth(0.15);
      for (let v = 0; v <= maximo; v += marca) {
        doc.setDrawColor(...LINEA);
        doc.line(izq, yDe(v), der, yDe(v));
        doc.text(compacto(v), izq - 2, yDe(v) + 1, { align: "right" });
      }
      // Banda entre el escenario malo y el bueno.
      doc.setFillColor(...BANDA);
      const contorno: [number, number][] = [...pts.map((p, i): [number, number] => [xDe(i), yDe(p.bueno)]), ...pts.map((p, i): [number, number] => [xDe(i), yDe(p.malo)]).reverse()];
      const segmentos = contorno.slice(1).map(([x, yy], i) => [x - contorno[i][0], yy - contorno[i][1]]);
      doc.lines(segmentos, contorno[0][0], contorno[0][1], [1, 1], "F", true);
      // Línea del escenario medio.
      doc.setDrawColor(...AZUL);
      doc.setLineWidth(0.6);
      for (let i = 1; i < pts.length; i++) doc.line(xDe(i - 1), yDe(pts[i - 1].medio), xDe(i), yDe(pts[i].medio));
      // Años en el eje horizontal: el primero, el último y algunos en el medio.
      fuente("helvetica", 7, GRIS_CLARO);
      const cada = Math.max(1, Math.ceil(pts.length / 6));
      pts.forEach((p, i) => {
        if (i % cada === 0 || i === pts.length - 1) doc.text(String(p.anio), xDe(i), abajo + 4, { align: i === 0 ? "left" : i === pts.length - 1 ? "right" : "center" });
      });
      y = abajo + 9;
      // Leyenda.
      fuente("helvetica", 8, GRIS);
      doc.setDrawColor(...AZUL);
      doc.setLineWidth(0.6);
      doc.line(margen, y - 1, margen + 6, y - 1);
      doc.text("Escenario medio", margen + 8, y);
      const x2 = margen + 8 + doc.getTextWidth("Escenario medio") + 8;
      doc.setFillColor(...BANDA);
      doc.rect(x2, y - 2.8, 6, 3, "F");
      doc.text("Entre el escenario malo y el bueno (8 de cada 10 veces)", x2 + 8, y);
      y += 5;
    }

    if (s.tabla) {
      const t = s.tabla;
      const conColor = !!t.colores;
      const sangria = conColor ? 5 : 0;
      const pesos = t.anchos ?? t.columnas.map(() => 1);
      const total = pesos.reduce((a, b) => a + b, 0);
      const anchos = pesos.map((p) => (p / total) * (util - sangria));
      const fila = (celdas: string[], encabezado: boolean, color: string | null): void => {
        fuente("helvetica", encabezado ? 7.5 : 9, encabezado ? GRIS : TINTA, encabezado ? "bold" : "normal");
        const partidas = celdas.map((cel, i) => doc.splitTextToSize(encabezado ? cel.toUpperCase() : cel, anchos[i] - 3) as string[]);
        const salto = encabezado ? 3.6 : 4.2;
        const h = Math.max(...partidas.map((p) => p.length)) * salto + 3.6;
        const pagina = doc.getNumberOfPages();
        espacio(h);
        // Si la tabla sigue en otra página, se repiten los títulos de las columnas.
        if (!encabezado && doc.getNumberOfPages() !== pagina) {
          y += 3;
          fila(t.columnas, true, null);
          fuente("helvetica", 9, TINTA);
        }
        if (color) {
          doc.setFillColor(...rgb(color));
          doc.roundedRect(margen, y - 2.7, 2.8, 2.8, 0.5, 0.5, "F");
        }
        let x = margen + sangria;
        partidas.forEach((lineas, i) => {
          const der = t.derecha?.includes(i);
          lineas.forEach((l, k) => doc.text(l, der ? x + anchos[i] - 3 : x, y + k * salto, { align: der ? "right" : "left" }));
          x += anchos[i];
        });
        y += h;
        doc.setDrawColor(...(encabezado ? GRIS_CLARO : LINEA));
        doc.setLineWidth(encabezado ? 0.3 : 0.2);
        doc.line(margen, y - 3.6, ancho - margen, y - 3.6);
      };
      y += 3;
      fila(t.columnas, true, null);
      t.filas.forEach((f, i) => fila(f, false, t.colores?.[i] ?? null));
      y += 1;
    }

    if (s.tarjetas?.length) {
      y += 1;
      for (const tj of s.tarjetas) {
        const columnas = Math.min(3, tj.datos.length);
        const anchoDato = (util - 10) / columnas;
        const altoDatos = Math.max(...tj.datos.map((d) => altoDeTexto(d.valor, 9.5, anchoDato - 4, 4.4))) + 6;
        const altoNota = tj.nota ? altoDeTexto(tj.nota, 9, util - 10, 4.4) + 5 : 0;
        const altoTarjeta = 18 + altoDatos + altoNota + 3;
        espacio(altoTarjeta + 3);
        const arriba = y;
        doc.setDrawColor(...LINEA);
        doc.setLineWidth(0.3);
        doc.roundedRect(margen, arriba, util, altoTarjeta, 1.5, 1.5, "S");
        // Franja de color a la izquierda: verde si está cubierto, amarillo si falta.
        doc.setFillColor(...(tj.bien ? VERDE : SOL));
        doc.rect(margen, arriba + 1.5, 1.2, altoTarjeta - 3, "F");
        fuente("helvetica", 12.5, TINTA, "bold");
        doc.text(tj.titulo, margen + 5, arriba + 7.5);
        fuente("helvetica", 9, tj.bien ? VERDE : AVISO, "bold");
        doc.text(tj.estado, ancho - margen - 5, arriba + 7.5, { align: "right" });
        fuente("helvetica", 8.5, GRIS);
        doc.text(tj.subtitulo, margen + 5, arriba + 12.5);
        y = arriba + 19;
        tj.datos.forEach((d, i) => {
          const x = margen + 5 + i * anchoDato;
          fuente("helvetica", 7.5, GRIS);
          doc.text(d.titulo, x, y);
          fuente("helvetica", 9.5, TINTA);
          doc.text(doc.splitTextToSize(d.valor, anchoDato - 4) as string[], x, y + 4.8, { lineHeightFactor: 1.3 });
        });
        y += altoDatos;
        if (tj.nota) {
          doc.setDrawColor(...LINEA);
          doc.line(margen + 5, y - 1, ancho - margen - 5, y - 1);
          y += 3.5;
          fuente("helvetica", 9, GRIS);
          doc.text(doc.splitTextToSize(tj.nota, util - 10) as string[], margen + 5, y, { lineHeightFactor: 1.3 });
        }
        y = arriba + altoTarjeta + 3;
      }
    }

    if (s.notas?.length) y += 2;
    for (const p of s.notas ?? []) {
      texto(p, 9, GRIS, { interlinea: 4.5 });
      y += 2;
    }
  });

  // ─── Avisos ────────────────────────────────────────────────────────────────
  espacio(altoDeTexto(c.avisos, 7.5, util, 3.6) + 16);
  y += 6;
  doc.setDrawColor(...LINEA);
  doc.line(margen, y, ancho - margen, y);
  y += 6;
  texto("Importante", 8, GRIS, { estilo: "bold" });
  y += 0.5;
  texto(c.avisos, 7.5, GRIS, { interlinea: 3.6 });

  // ─── Pie de cada página ────────────────────────────────────────────────────
  const paginas = doc.getNumberOfPages();
  for (let i = 1; i <= paginas; i++) {
    doc.setPage(i);
    fuente("helvetica", 7.5, GRIS_CLARO);
    // La dirección desde la que se generó: así el PDF siempre lleva una dirección que existe.
    doc.text(`Patrimonia · ${window.location.host}`, margen, alto - 10);
    doc.text(`Página ${i} de ${paginas}`, ancho - margen, alto - 10, { align: "right" });
  }
  doc.save(c.nombreArchivo);
}
