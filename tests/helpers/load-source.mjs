import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInThisContext } from "node:vm";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);
const modules = new Map();

/** Charge les vrais modules TS/TSX en mémoire. Les CSS sont nommés, sans rendu graphique. */
export function loadSource(path) {
  const candidate = resolve(root, path);
  const filename = extname(candidate) ? candidate : [candidate + ".tsx", candidate + ".ts"].find(existsSync);
  assert.ok(filename, "Module source introuvable : " + path);
  if (modules.has(filename)) return modules.get(filename).exports;
  const module = { exports: {} };
  modules.set(filename, module);
  const compiled = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 },
  });
  const sourceRequire = (specifier) => {
    // Les tests exécutent ces modules dans Node ; Next contrôle cette frontière en build.
    if (specifier === "server-only") return {};
    if (specifier.endsWith(".module.css")) return { __esModule: true, default: new Proxy({}, { get: (_target, key) => String(key) }) };
    if (specifier.startsWith("@/")) return loadSource("src/" + specifier.slice(2));
    if (specifier.startsWith(".")) return loadSource(resolve(dirname(filename), specifier));
    return require(specifier);
  };
  runInThisContext("(function(require,module,exports){\n" + compiled.outputText + "\n})", { filename })(sourceRequire, module, module.exports);
  return module.exports;
}
