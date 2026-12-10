import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, dirname, relative, sep } from 'node:path';
import { execFileSync } from 'node:child_process';

const project = process.cwd();
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = resolve(dir, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}
function exactCase(file) {
  let current = project;
  for (const name of relative(project, file).split(sep)) {
    assert.ok(readdirSync(current).includes(name), `Mayúsculas incorrectas: ${file} (${name})`);
    current = resolve(current, name);
  }
}
let imports = 0;
const files = walk(resolve('src'));
for (const file of files.filter(file => /\.(jsx?|css)$/.test(file))) {
  const source = readFileSync(file, 'utf8');
  assert.doesNotMatch(source, /^(?:<{7}|>{7}|={7}$|\|{7})/m, `Conflicto en ${file}`);
  for (const match of source.matchAll(/(?:\bfrom\s*|\bimport\s*|\bimport\s*\()['"](\.[^'"]+)['"]/g)) {
    const target = resolve(dirname(file), match[1].split('?')[0]);
    const resolved = [target, target + '.js', target + '.jsx', resolve(target, 'index.js'), resolve(target, 'index.jsx')].find(existsSync);
    assert.ok(resolved, `Importación inexistente: ${file} -> ${match[1]}`);
    exactCase(resolved);
    imports++;
  }
}
const tracked = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const byCase = new Map();
for (const file of new Set(tracked)) {
  const previous = byCase.get(file.toLowerCase());
  assert.ok(!previous || previous === file, `Colisión de nombres: ${previous} / ${file}`);
  byCase.set(file.toLowerCase(), file);
  if (file.startsWith('src/') && existsSync(resolve(file))) exactCase(resolve(file));
}
const source = files.filter(file => /\.jsx?$/.test(file)).map(file => readFileSync(file, 'utf8')).join('\n');
assert.equal((source.match(/<BrowserRouter(?:\s|>)/g) || []).length, 1, 'Debe existir un solo BrowserRouter');
assert.equal((source.match(/createRoot\(/g) || []).length, 1, 'Debe existir un solo punto de montaje');
assert.doesNotMatch(source, /<HashRouter(?:\s|>)/, 'No deben existir routers de módulo');
console.log(`PASS: ${imports} importaciones relativas con nombres exactos, sin colisiones ni conflictos; un router y una entrada`);
