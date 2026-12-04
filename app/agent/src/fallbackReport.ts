/**
 * Plan B sin IA: si el modelo no responde, el agente igual entrega un informe
 * con datos leídos directamente del contrato del token (solo lectura).
 * El informe declara que se generó sin modelo de IA.
 */
import * as cr from "@bnbagent/studio-runtime/tools";

const CALLS = [
  ["Nombre", "name()", ["string"]],
  ["Símbolo", "symbol()", ["string"]],
  ["Decimales", "decimals()", ["uint8"]],
  ["Suministro total (unidades mínimas)", "totalSupply()", ["uint256"]],
  ["Dueño del contrato", "owner()", ["address"]],
] as const;

function formatUnits(raw: string, decimals: number): string {
  const s = raw.padStart(decimals + 1, "0");
  const int = s.slice(0, s.length - decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const frac = s.slice(s.length - decimals).replace(/0+$/, "");
  return frac ? `${int},${frac}` : int;
}

export async function fallbackReport(prompt: string, reason: string, network: string): Promise<string> {
  const address = prompt.match(/0x[a-fA-F0-9]{40}/)?.[0];
  const now = new Date().toISOString();
  if (!address) {
    return `INFORME (modo sin IA) · ${now}\n\nNo encontré una dirección de contrato en el pedido, así que no pude leer datos on-chain.\nMotivo del modo sin IA: ${reason}`;
  }
  const found: Record<string, string> = {};
  const missing: string[] = [];
  for (const [label, sig, out] of CALLS) {
    try {
      const r = (await cr.contractCallView(address, sig, [], [...out], network)) as { decoded?: unknown[] };
      found[label] = String(r.decoded?.[0]);
    } catch {
      missing.push(label);
    }
  }
  const dec = Number(found["Decimales"]);
  const supply = found["Suministro total (unidades mínimas)"];
  const supplyHuman = supply && Number.isFinite(dec) ? formatUnits(supply, dec) : null;
  const owner = found["Dueño del contrato"];

  const risks: string[] = [];
  if (owner && !/^0x0{40}$/i.test(owner)) {
    risks.push(`El contrato tiene un dueño (${owner}). Un dueño puede tener permisos especiales, como crear o congelar tokens; no se revisó el código para confirmarlo.`);
  }
  if (network.includes("testnet")) {
    risks.push("Es un token de la red de prueba: no tiene valor real y su nombre puede imitar al de un token real.");
  }
  if (missing.length) risks.push(`No respondieron estas lecturas: ${missing.join(", ")}.`);

  return [
    `INFORME DE DUE DILIGENCE · modo sin IA`,
    `Red: ${network} · Contrato: ${address} · Observado: ${now}`,
    ``,
    `DATOS VERIFICADOS ON-CHAIN (lectura directa del contrato)`,
    ...Object.entries(found).map(([k, v]) => `- ${k}: ${v}`),
    supplyHuman ? `- Suministro total legible: ${supplyHuman} ${found["Símbolo"] ?? ""}`.trimEnd() : ``,
    ``,
    `SEÑALES DE RIESGO`,
    ...risks.map((r) => `- ${r}`),
    ``,
    `LO QUE NO SE VERIFICÓ`,
    `- Código fuente, permisos del dueño, historial de transacciones y distribución entre billeteras.`,
    ``,
    `CONCLUSIÓN`,
    `${found["Nombre"] ?? "El token"} (${found["Símbolo"] ?? "?"}) responde como un ERC-20 estándar en ${network}; la revisión es parcial y no constituye consejo de inversión.`,
    ``,
    `Nota: este informe se generó sin modelo de IA porque el modelo no estaba disponible (${reason}). Los datos son lecturas directas de la blockchain.`,
  ].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}
