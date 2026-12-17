// Límite de pedidos por IP, en memoria.
//
// En Vercel cada instancia del servidor tiene su propia memoria, así que el límite es aproximado
// (por instancia). Alcanza para frenar abusos simples.

const ventanas = new Map<string, number[]>();

/** true si la IP todavía puede hacer un pedido: como mucho `maximo` en `segundos`. */
export function permitir(ip: string, maximo: number, segundos: number, ahora = Date.now()): boolean {
  const desde = ahora - segundos * 1000;
  const previos = (ventanas.get(ip) ?? []).filter((t) => t > desde);
  if (previos.length >= maximo) {
    ventanas.set(ip, previos);
    return false;
  }
  previos.push(ahora);
  ventanas.set(ip, previos);
  if (ventanas.size > 10_000) ventanas.clear(); // no crecer sin límite
  return true;
}
