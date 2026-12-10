import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { resolve, dirname, relative, sep } from "node:path";
import { execFileSync } from "node:child_process";

const project = process.cwd();
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = resolve(dir, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}
function exactCase(file) {
  let current = project;
  for (const name of relative(project, file).split(sep)) {
    assert.ok(
      readdirSync(current).includes(name),
      `Mayúsculas incorrectas: ${file} (${name})`,
    );
    current = resolve(current, name);
  }
}
let imports = 0;
let resources = 0;
const files = walk(resolve("src"));
const graph = new Map();
const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const dependencies = new Set(
  Object.keys({ ...manifest.dependencies, ...manifest.devDependencies }),
);
for (const file of files.filter((file) => /\.(jsx?|css)$/.test(file))) {
  const source = readFileSync(file, "utf8");
  const edges = [];
  assert.doesNotMatch(
    source,
    /^(?:<{7}|>{7}|={7}$|\|{7})/m,
    `Conflicto en ${file}`,
  );
  for (const match of source.matchAll(
    /['"](\/(?!\/)[^'"\n]+\.(?:png|jpe?g|svg|webp|gif|ico))(?:[?#][^'"]*)?['"]/gi,
  )) {
    const resource = resolve("public", decodeURIComponent(match[1].slice(1)));
    assert.ok(
      existsSync(resource),
      `Recurso inexistente: ${file} -> ${match[1]}`,
    );
    exactCase(resource);
    resources++;
  }
  for (const match of source.matchAll(
    /(?:\bfrom\s*|\bimport\s*|\bimport\s*\()['"](\.[^'"]+)['"]/g,
  )) {
    const target = resolve(dirname(file), match[1].split("?")[0]);
    const resolved = [
      target,
      target + ".js",
      target + ".jsx",
      resolve(target, "index.js"),
      resolve(target, "index.jsx"),
    ].find(existsSync);
    assert.ok(resolved, `Importación inexistente: ${file} -> ${match[1]}`);
    exactCase(resolved);
    edges.push(resolved);
    imports++;
  }
  for (const match of source.matchAll(
    /(?:\bfrom\s*|\bimport\s*|\bimport\s*\()['"]([^.'"/][^'"]*)['"]/g,
  )) {
    const dependency = match[1].startsWith("@")
      ? match[1].split("/").slice(0, 2).join("/")
      : match[1].split("/")[0];
    assert.ok(
      dependencies.has(dependency),
      `Dependencia no declarada: ${file} -> ${dependency}`,
    );
  }
  graph.set(file, edges);
}
const complete = new Set();
function visit(file, chain = []) {
  assert.ok(
    !chain.includes(file),
    `Dependencia circular: ${[...chain, file].map((item) => relative(project, item)).join(" -> ")}`,
  );
  if (complete.has(file)) return;
  for (const target of graph.get(file) || []) visit(target, [...chain, file]);
  complete.add(file);
}
for (const file of graph.keys()) visit(file);
// Las copias de prueba en Linux pueden contener solo los archivos de aplicación.
const tracked = process.argv.includes("--source-only")
  ? files.map((file) => relative(project, file).split(sep).join("/"))
  : execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
      .split("\0")
      .filter(Boolean);
const byCase = new Map();
for (const file of new Set(tracked)) {
  const previous = byCase.get(file.toLowerCase());
  assert.ok(
    !previous || previous === file,
    `Colisión de nombres: ${previous} / ${file}`,
  );
  byCase.set(file.toLowerCase(), file);
  if (file.startsWith("src/") && existsSync(resolve(file)))
    exactCase(resolve(file));
}
const source = files
  .filter((file) => /\.jsx?$/.test(file))
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");
assert.equal(
  (source.match(/<BrowserRouter(?:\s|>)/g) || []).length,
  1,
  "Debe existir un solo BrowserRouter",
);
assert.equal(
  (source.match(/createRoot\(/g) || []).length,
  1,
  "Debe existir un solo punto de montaje",
);
assert.doesNotMatch(
  source,
  /<HashRouter(?:\s|>)/,
  "No deben existir routers de módulo",
);
console.log(
  `PASS: ${imports} importaciones y ${resources} recursos con nombres exactos; dependencias declaradas, sin ciclos, colisiones ni conflictos; un router y una entrada`,
);
