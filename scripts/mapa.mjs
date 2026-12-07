/**
 * @file Genera MAPA.md con el diagrama de qué archivo importa a cuál.
 * Uso: npm run mapa
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const RAIZ = "src";
const EXTENSIONES = [".js", ".jsx"];
const avisos = [];

const normalizar = (ruta) => ruta.replaceAll("\\", "/");

/** Lista todos los .js y .jsx de una carpeta, incluidas las subcarpetas. */
function listar(carpeta) {
  return readdirSync(carpeta).flatMap((nombre) => {
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) return listar(ruta);
    return EXTENSIONES.some((e) => nombre.endsWith(e))
      ? [normalizar(ruta)]
      : [];
  });
}

const archivos = listar(RAIZ);
const porMinuscula = new Map(archivos.map((a) => [a.toLowerCase(), a]));

/** Convierte un import relativo en el archivo real. Avisa si las mayúsculas no coinciden. */
function resolverImport(desde, ruta) {
  const base = normalizar(join(dirname(desde), ruta));
  const candidatos = [
    base,
    ...EXTENSIONES.map((e) => base + e),
    ...EXTENSIONES.map((e) => `${base}/index${e}`),
  ];
  for (const candidato of candidatos) {
    const real = porMinuscula.get(candidato.toLowerCase());
    if (real) {
      if (real !== candidato)
        avisos.push(
          `${desde} importa "${ruta}", pero el archivo real es ${real}`,
        );
      return real;
    }
  }
  return null;
}

// Paso 1: leer los imports de cada archivo.
const usa = new Map(archivos.map((a) => [a, []]));
for (const archivo of archivos) {
  const texto = readFileSync(archivo, "utf8");
  for (const [, ruta] of texto.matchAll(
    /(?:from\s+|import\s*\(\s*)["'](\.[^"']+)["']/g,
  )) {
    const destino = resolverImport(archivo, ruta);
    if (destino) usa.get(archivo).push(destino);
  }
}

// Paso 2: contar cuántos archivos importan a cada uno.
const importadoPor = new Map(archivos.map((a) => [a, 0]));
for (const destinos of usa.values()) {
  for (const d of new Set(destinos))
    importadoPor.set(d, importadoPor.get(d) + 1);
}

// Paso 3: escribir MAPA.md.
const id = new Map(archivos.map((a, i) => [a, `n${i}`]));
const nombre = (a) => a.replace(`${RAIZ}/`, "");
const lineas = [
  "# Mapa del proyecto",
  "",
  "Generado con `npm run mapa`. No lo edites a mano: se vuelve a crear cada vez.",
  "",
  "```mermaid",
  "graph LR",
];
for (const a of archivos) lineas.push(`  ${id.get(a)}["${nombre(a)}"]`);
for (const [a, destinos] of usa) {
  for (const d of new Set(destinos))
    lineas.push(`  ${id.get(a)} --> ${id.get(d)}`);
}
lineas.push("```", "", "## Resumen por archivo", "");
lineas.push("| Archivo | Importa a | Lo importan |", "|---|---|---|");
for (const a of archivos) {
  lineas.push(
    `| ${nombre(a)} | ${new Set(usa.get(a)).size} | ${importadoPor.get(a)} |`,
  );
}

const sueltos = archivos.filter(
  (a) => importadoPor.get(a) === 0 && !a.endsWith("main.jsx"),
);
lineas.push("", "## Archivos que nadie importa", "");
lineas.push(
  ...(sueltos.length ? sueltos.map((a) => `- ${nombre(a)}`) : ["Ninguno."]),
);

lineas.push("", "## Avisos de mayúsculas", "");
lineas.push(
  ...(avisos.length ? [...new Set(avisos)].map((a) => `- ${a}`) : ["Ninguno."]),
);

writeFileSync("MAPA.md", lineas.join("\n") + "\n");
console.log(`MAPA.md generado: ${archivos.length} archivos analizados.`);
