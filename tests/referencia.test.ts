// Valores de referencia calculados con otros solvers sobre los datos reales de J.P. Morgan 2027.
// Se saltean si datos/supuestos-2027.json no está (repositorio público).
//
// Tolerancias (sección 5 del documento): retorno y volatilidad ±0,05 puntos; pesos ±1 punto.
// Si un test falla, no se ajusta el número: se busca la diferencia.
import { describe, expect, it } from "vitest";
import {
  carteraMaximoRetorno,
  carteraMaximoSharpe,
  carteraMinimaVolatilidad,
  carteraParaVolatilidad,
  crearProblema,
} from "../src/motor/optimizador";
import type { ReglasCartera } from "../src/motor/tipos";
import { compararCartera, hayDatosReales, leerJson, reglas, supuestosReales, type Esperado } from "./ayuda";

describe.skipIf(!hayDatosReales)("datos reales", () => {
  // Calculadas por Gonzalo con cvxpy (tabla de la sección 5 del documento).
  describe("restricciones del documento: reproduce la tabla de cvxpy", () => {
    const problema = () => crearProblema(supuestosReales(), leerJson<ReglasCartera>("tests/fixtures/reglas-del-documento.json"));
    const tabla: [string, Esperado][] = [
      ["Conservador", { volatilidad: 4, retornoAritmetico: 5.58, pesos: { tesoro_medio: 42.4, renta_fija_agregada: 38.5, corporativos_hy: 10.0, acciones_eeuu_grandes: 1.8, inmobiliario_cotizado: 2.2, materias_primas: 4.4 } }],
      ["Moderado conservador", { volatilidad: 7, retornoAritmetico: 6.86, pesos: { tesoro_largo: 2.9, renta_fija_agregada: 53.8, corporativos_hy: 10.0, acciones_eeuu_grandes: 7.8, acciones_eeuu_chicas: 2.4, acciones_desarrollados_ex_eeuu: 5.5, inmobiliario_cotizado: 10.0, oro: 7.6 } }],
      ["Moderado", { volatilidad: 10, retornoAritmetico: 7.75, pesos: { tesoro_largo: 15.0, renta_fija_agregada: 10.8, corporativos_hy: 10.0, deuda_emergente: 10.0, acciones_eeuu_grandes: 17.1, acciones_eeuu_chicas: 5.1, acciones_desarrollados_ex_eeuu: 12.0, inmobiliario_cotizado: 10.0, oro: 10.0 } }],
      ["Moderado agresivo", { volatilidad: 13, retornoAritmetico: 8.47, pesos: { tesoro_largo: 15.0, corporativos_hy: 4.7, acciones_eeuu_grandes: 30.1, acciones_eeuu_chicas: 9.0, acciones_desarrollados_ex_eeuu: 21.1, inmobiliario_cotizado: 10.0, oro: 10.0 } }],
      ["Agresivo", { volatilidad: 16, retornoAritmetico: 8.98, pesos: { tesoro_largo: 1.1, acciones_eeuu_grandes: 40.8, acciones_eeuu_chicas: 10.0, acciones_desarrollados_ex_eeuu: 30.8, inmobiliario_cotizado: 10.0, oro: 7.2 } }],
    ];
    it.each(tabla)("%s", (_perfil, esperada) => {
      compararCartera(carteraParaVolatilidad(problema(), esperada.volatilidad), esperada);
    });
    it("máximo retorno: 9,17% con 17,28% de volatilidad", () => {
      const c = carteraMaximoRetorno(problema());
      expect(Math.abs(c.retornoAritmetico - 9.17)).toBeLessThanOrEqual(0.05);
      expect(Math.abs(c.volatilidad - 17.28)).toBeLessThanOrEqual(0.05);
    });
    it("mínima volatilidad: 0,68%", () => {
      expect(Math.abs(carteraMinimaVolatilidad(problema()).volatilidad - 0.68)).toBeLessThanOrEqual(0.05);
    });
    it("máximo Sharpe: casi toda renta fija, volatilidad cerca de 3,5%", () => {
      const c = carteraMaximoSharpe(problema());
      expect(c.volatilidad).toBeGreaterThan(2.5);
      expect(c.volatilidad).toBeLessThan(4.5);
    });
  });

  // Calculadas con este mismo motor sobre los datos 2027 redondeados a dos decimales, el 16/12/2026,
  // con las siete clases y las reglas actuales: ninguna clase pasa de 50%, el oro no pasa de 10%,
  // y las acciones grandes de EE.UU. son al menos la mitad de las acciones.
  // Sirven para avisar si un cambio mueve las carteras.
  describe("cartera diversificada (siete clases, tope 50%)", () => {
    const problema = () => crearProblema(supuestosReales(), reglas("diversificada"));
    const tabla: [string, Esperado][] = [
      ["Conservador", { volatilidad: 4, retornoAritmetico: 5.44, pesos: { liquidez_usd: 9.88, tesoro_medio: 30.6, renta_fija_agregada: 50, acciones_eeuu_grandes: 7.11, acciones_desarrollados_ex_eeuu: 1.84, oro: 0.57 } }],
      ["Moderado conservador", { volatilidad: 7, retornoAritmetico: 6.70, pesos: { tesoro_medio: 6.28, tesoro_largo: 8.71, renta_fija_agregada: 50, acciones_eeuu_grandes: 16.61, acciones_desarrollados_ex_eeuu: 9.93, oro: 8.47 } }],
      ["Moderado", { volatilidad: 10, retornoAritmetico: 7.61, pesos: { tesoro_largo: 27.45, renta_fija_agregada: 16.43, acciones_eeuu_grandes: 23.06, acciones_desarrollados_ex_eeuu: 23.06, oro: 10 } }],
      ["Moderado agresivo", { volatilidad: 13, retornoAritmetico: 8.35, pesos: { tesoro_largo: 20.62, acciones_eeuu_grandes: 34.9, acciones_desarrollados_ex_eeuu: 34.9, oro: 9.58 } }],
      ["Agresivo", { volatilidad: 16, retornoAritmetico: 8.85, pesos: { tesoro_largo: 4.74, acciones_eeuu_grandes: 45.13, acciones_desarrollados_ex_eeuu: 45.13, oro: 4.99 } }],
    ];
    it.each(tabla)("%s", (_perfil, esperada) => {
      compararCartera(carteraParaVolatilidad(problema(), esperada.volatilidad), esperada);
    });
    it("máximo retorno: 9,08% con 17,55% de volatilidad", () => {
      const c = carteraMaximoRetorno(problema());
      expect(Math.abs(c.retornoAritmetico - 9.08)).toBeLessThanOrEqual(0.05);
      expect(Math.abs(c.volatilidad - 17.55)).toBeLessThanOrEqual(0.05);
    });
    it("mínima volatilidad: 1,79%", () => {
      expect(Math.abs(carteraMinimaVolatilidad(problema()).volatilidad - 1.79)).toBeLessThanOrEqual(0.05);
    });
  });

  describe("cartera simple (acciones globales y bonos globales cubiertos)", () => {
    const problema = () => crearProblema(supuestosReales(), reglas("simple"));
    it.each([
      [4, 4],
      [7, 34],
      [10, 53],
      [13, 72],
      [16, 89],
    ])("volatilidad %i%%: alrededor de %i%% en acciones", (vol, acciones) => {
      expect(Math.abs(carteraParaVolatilidad(problema(), vol).pesos.acciones_globales - acciones)).toBeLessThanOrEqual(1);
    });
  });
});
