// Encapsula las hojas originales sin cambiar sus declaraciones ni breakpoints.
// Uso: node scripts/scope-css.mjs .role-scope archivo.css [...]
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import postcss from "postcss";

const [scope, ...files] = process.argv.slice(2);
if (!scope || !files.length) throw new Error("Faltan scope y archivos CSS");
for (const file of files) {
  const source = readFileSync(file, "utf8");
  const scoped = source.startsWith(`/* scope: ${scope} */`);
  const root = postcss.parse(source, { from: file });
  const keyframes = new Map();
  const prefix = `${scope.slice(1)}-${basename(file, ".css").toLowerCase()}-`;
  root.walkAtRules(/keyframes$/, (rule) => {
    if (rule.params.startsWith(prefix)) return;
    keyframes.set(rule.params, prefix + rule.params);
    rule.params = prefix + rule.params;
  });
  root.walkDecls(/^(animation|animation-name)$/, (declaration) => {
    declaration.value = declaration.value.replace(
      /[\w-]+/g,
      (token) => keyframes.get(token) || token,
    );
  });
  root.walkRules((rule) => {
    if (rule.parent.type === "atrule" && /keyframes$/i.test(rule.parent.name))
      return;
    if (scoped) return;
    rule.selectors = rule.selectors.map((selector) => {
      const cleaned = selector
        .replace(/:root|#root/g, scope)
        .replace(
          /(^|[\s>+~])(?:html|body)(?=$|[\s>+~.#[:])/g,
          (_, before) => before + scope,
        );
      if (cleaned.startsWith(scope)) return cleaned;
      return `:where(${scope}) ${cleaned}`;
    });
  });
  writeFileSync(
    file,
    `${scoped ? "" : `/* scope: ${scope} */\n`}${root.toString()}`,
  );
}
