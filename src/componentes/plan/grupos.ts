import type { ClaseActivo, TipoClase } from "@/motor/tipos";

// Colores de los cuatro grupos, en el orden en que se muestran: acciones (verde, lo que hace crecer
// la cartera), bonos (azul), oro (dorado) y liquidez (gris claro). El dorado y el gris tienen poco
// contraste con el fondo: por eso la mezcla siempre lleva etiquetas y porcentajes, nunca solo color.
export const grupos: { id: TipoClase; nombre: string; color: string; textoSobreColor: string }[] = [
  { id: "acciones", nombre: "Acciones", color: "#1f7a55", textoSobreColor: "#ffffff" },
  { id: "renta_fija", nombre: "Bonos", color: "#3d6a99", textoSobreColor: "#ffffff" },
  { id: "alternativos", nombre: "Oro", color: "#e0a526", textoSobreColor: "#14201b" },
  { id: "liquidez", nombre: "Liquidez", color: "#b9c6cf", textoSobreColor: "#14201b" },
];

export const colorDeGrupo = (tipo: TipoClase) => grupos.find((g) => g.id === tipo)!.color;

/** Suma los pesos (en %) de cada grupo. */
export function pesosPorGrupo(pesos: Record<string, number>, clases: ClaseActivo[]): { id: TipoClase; nombre: string; peso: number }[] {
  const tipo = new Map(clases.map((c) => [c.id, c.tipo]));
  return grupos.map((g) => ({
    id: g.id,
    nombre: g.nombre,
    peso: Object.entries(pesos).reduce((s, [id, p]) => s + (tipo.get(id) === g.id ? p : 0), 0),
  }));
}
