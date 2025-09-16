// apps/playground/scripts/dev.ts
import { cssModuleTypesPlugin } from "../plugins/css-types";
import { watch as fsWatch } from "node:fs";
import { stat, readdir, writeFile } from "node:fs/promises";
import { resolve, join, extname, basename } from "node:path";

type BuildConfig = Parameters<typeof Bun.build>[0];

const buildConfig = {
  entrypoints: ["src/client.ts"],
  outdir: "public",
  splitting: true,
  sourcemap: "inline",
  minify: false,
  format: "esm",
  plugins: [cssModuleTypesPlugin({ verbose: true })],
} satisfies BuildConfig;

const PUBLIC = resolve(new URL("../public", import.meta.url).pathname);
const MANIFEST = join(PUBLIC, ".css-dev.json");
const SRC = resolve(new URL("../src", import.meta.url).pathname);

// extensões que disparam rebuild (ignora .d.ts)
const VALID_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".css"]);

await buildOnce("initial");

// watcher: macOS/Win usa recursive, Linux cai em polling
if (supportsRecursiveWatch()) {
  console.log("[playground] watching (fs.watch recursive)");
  const w = fsWatch(SRC, { recursive: true }, (_event, filename) => {
    if (!filename) return;
    const full = join(SRC, filename.toString());
    if (!isWatchedFile(full)) return;
    void buildOnce(`change ${filename}`);
  });
  process.on("SIGINT", () => { w.close(); process.exit(0); });
} else {
  console.log("[playground] watching (polling)");
  const mtimes = new Map<string, number>();
  const tick = async () => {
    for await (const file of walk(SRC)) {
      if (!isWatchedFile(file)) continue;
      try {
        const m = (await stat(file)).mtimeMs;
        const prev = mtimes.get(file) ?? 0;
        if (m !== prev) {
          mtimes.set(file, m);
          await buildOnce(`change ${file}`);
        }
      } catch {}
    }
    // limpa deletados
    for (const f of Array.from(mtimes.keys())) {
      try { await stat(f); } catch { mtimes.delete(f); }
    }
  };
  const interval = setInterval(tick, 800);
  process.on("SIGINT", () => { clearInterval(interval); process.exit(0); });
}

// sobe o servidor e mantém o processo vivo
await import("../src/server");

/* ---------------- utils ---------------- */

function supportsRecursiveWatch() {
  return process.platform === "darwin" || process.platform === "win32";
}
function isWatchedFile(path: string) {
  const ext = extname(path).toLowerCase();
  if (ext === ".d.ts") return false; // evita loop por tipos gerados
  return VALID_EXT.has(ext);
}
async function* walk(dir: string): AsyncGenerator<string> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) yield* walk(full);
    else yield full;
  }
}

// roda a build, escreve manifest com os CSS gerados
async function buildOnce(tag: string) {
  const result = await Bun.build(buildConfig);
  await writeCssManifestFromOutputs(result?.outputs ?? []);
  console.log(`[playground] client built ${tag ? `(${tag})` : ""}`);
}

async function writeCssManifestFromOutputs(outputs: any[]) {
  // pega todos os outputs .css desse build
  const cssFiles = outputs
    .map(o => String(o?.path || ""))
    .filter(p => p.endsWith(".css"))
    .map(p => basename(p));

  // escreve o manifest só se mudou (evita tocar mtime)
  const payload = JSON.stringify({ css: cssFiles }, null, 2);
  try {
    const current = await Bun.file(MANIFEST).text();
    if (current === payload) return;
  } catch {}
  await writeFile(MANIFEST, payload, "utf8");
}

