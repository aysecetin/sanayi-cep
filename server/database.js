import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const databasePath = path.join(__dirname, "data", "database.json");

let writeQueue = Promise.resolve();

export async function readDatabase() {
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
