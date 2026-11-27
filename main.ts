// Build entry v2: salin app/ + screenshots/ ke direktori output, lalu tulis dossier.json.
// Node 22+ stdlib saja. Jalankan: MAKEFUN_OUTPUT_DIR=out node main.ts
import { cp, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DOSSIER_MAX_BYTES
} from "./vendor/makefun-frontend.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "out");

const caps = { text_max_bytes: DOSSIER_MAX_BYTES };

await mkdir(outDir, { recursive: true });
await cp(resolve(root, "app"), resolve(outDir, "app"), { recursive: true });
await cp(resolve(root, "screenshots"), resolve(outDir, "screenshots"), { recursive: true });

// buildDossier mengembalikan Uint8Array berisi JSON dossier — tulis langsung.
const dossier = await buildDossier(outDir, caps);
const json = Buffer.from(dossier).toString("utf8");
await writeFile(resolve(outDir, "dossier.json"), json, "utf8");
console.log("dossier written:", resolve(outDir, "dossier.json"), `(${json.length} bytes)`);
