import { describe, expect, it } from "vitest";
import { permitir } from "../src/servidor/limites";
import { ipDe, leerJson } from "../src/servidor/pedidos";
import { estadoObjetivos } from "../src/plan/pasos";
import type { ResultadoPlan } from "../src/plan/patrimonio";

describe("estado de los objetivos en el resumen", () => {
  const conEstados = (estados: string[], falta: number) => ({ objetivos: estados.map((estado) => ({ estado })), aporteFaltanteTotal: falta }) as unknown as ResultadoPlan;

  it("si no se cubre ninguno muestra cuánto falta, no «0 de 1»", () => {
    const uno = estadoObjetivos(conEstados(["sin_cubrir"], 300))!;
    expect(uno).toMatchObject({ titulo: "Para cubrir tu objetivo", valor: "USD 300", detalle: "más de ahorro por mes" });
    expect(uno.frase).toBe("Para cubrir tu objetivo te faltan USD 300 por mes.");
    expect(estadoObjetivos(conEstados(["parcial", "sin_cubrir"], 500))!.titulo).toBe("Para cubrir tus objetivos");
  });

  it("si se cubren todos o algunos lo dice en palabras", () => {
    expect(estadoObjetivos(conEstados(["cubierto"], 0))!.valor).toBe("Cubierto");
    expect(estadoObjetivos(conEstados(["cubierto", "cubierto"], 0))!.valor).toBe("Todos cubiertos");
    expect(estadoObjetivos(conEstados(["cubierto", "parcial"], 200))).toMatchObject({ valor: "1 de 2", detalle: "Faltan USD 200 por mes" });
    expect(estadoObjetivos(conEstados([], 0))).toBeNull();
  });
});

describe("lectura del cuerpo de un pedido", () => {
  const pedido = (cuerpo: string, encabezados: Record<string, string> = {}) => new Request("http://localhost/api", { method: "POST", body: cuerpo, headers: encabezados });

  it("devuelve el JSON si está bien formado", async () => {
    expect(await leerJson(pedido('{"a":1}'))).toEqual({ a: 1 });
  });

  it("devuelve null si no es JSON, está vacío o es demasiado grande", async () => {
    expect(await leerJson(pedido("hola"))).toBeNull();
    expect(await leerJson(pedido(""))).toBeNull();
    expect(await leerJson(pedido(JSON.stringify({ a: "x".repeat(20_000) })))).toBeNull();
    expect(await leerJson(pedido('{"a":1}', { "content-length": "999999" }))).toBeNull();
  });

  it("toma la primera IP que informa la plataforma", () => {
    expect(ipDe(pedido("{}", { "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
    expect(ipDe(pedido("{}"))).toBe("desconocida");
  });
});

describe("límite por IP", () => {
  it("permite hasta el máximo en la ventana y después corta", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(permitir("1.1.1.1", 3, 60, t + i)).toBe(true);
    expect(permitir("1.1.1.1", 3, 60, t + 10)).toBe(false);
    expect(permitir("2.2.2.2", 3, 60, t + 10)).toBe(true);
    expect(permitir("1.1.1.1", 3, 60, t + 61_000)).toBe(true);
  });
});
