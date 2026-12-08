import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ORDERED_MODULES = [
  "src/core/keymap.js",
  "src/core/prng.js",
  "src/core/metrics.js",
  "src/core/export.js",
  "src/core/engine.js",
  "src/app/audio.js",
  "src/app/panelView.js",
  "src/app/storage.js",
  "src/app/main.js",
];

function stripModuleSyntax(source) {
  let out = source.replace(/^\s*import\s+[\s\S]*?\s+from\s+["'][^"']+["'];?\s*$/gm, "");
  out = out.replace(/^\s*export\s+(?=(?:const|let|var|function|class|async)\b)/gm, "");
  return out.trim();
}

const chunks = ORDERED_MODULES.map((relPath) => {
  const fullPath = path.join(__dirname, relPath);
  const raw = fs.readFileSync(fullPath, "utf8");
  return `// === ${relPath} ===\n${stripModuleSyntax(raw)}`;
});

const bundle = `/* Wygenerowano automatycznie przez build_standalone.mjs — nie edytuj ręcznie. */
(function () {
  "use strict";

${chunks.join("\n\n")}
})();
`;

const bundlePath = path.join(__dirname, "app.bundle.js");
fs.writeFileSync(bundlePath, bundle, "utf8");

const indexHtml = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const stylesCss = fs.readFileSync(path.join(__dirname, "styles.css"), "utf8");

const standaloneHtml = indexHtml
  .replace(
    /<link\s+rel="stylesheet"\s+href="styles\.css"\s*>/i,
    () => `<style>\n${stylesCss}\n  </style>`
  )
  .replace(
    /<script\s+[^>]*src="(?:src\/app\/main\.js|app\.bundle\.js)"[^>]*><\/script>/i,
    () => `<script>\n${bundle}\n  </script>`
  );

const standalonePath = path.join(__dirname, "vts-standalone.html");
fs.writeFileSync(standalonePath, standaloneHtml, "utf8");

console.log(`Wygenerowano: ${bundlePath}`);
console.log(`Wygenerowano: ${standalonePath}`);
