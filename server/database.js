import { copyFile, readFile, rename, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.join(__dirname, "data", "database.json");

// On Vercel the deployed files are read-only, so the demo works on a copy in /tmp.
// The copy lives as long as the function instance, so the live demo resets now and then.
const databasePath = process.env.VERCEL ? "/tmp/sanayi-cep-database.json" : seedPath;

async function ensureDatabase() {
  if (databasePath !== seedPath && !existsSync(databasePath)) {
    await copyFile(seedPath, databasePath);
  }
}

let writeQueue = Promise.resolve();

export async function readDatabase() {
  await ensureDatabase();
  const raw = await readFile(databasePath, "utf8");
  return JSON.parse(raw);
}

async function writeDatabase(data) {
  const tempPath = `${databasePath}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await rename(tempPath, databasePath);
}

export async function transaction(mutator) {
  const run = writeQueue.then(async () => {
    const data = await readDatabase();
    const result = await mutator(data);
    await writeDatabase(data);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

export function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export const demoContext = {
  companyId: "firma-denizli-oto",
  userId: "user-admin",
};
