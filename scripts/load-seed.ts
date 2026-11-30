import { readFile } from "node:fs/promises";
import path from "node:path";
import { replaceAll, storePath } from "../agent/lib/store.ts";
import type { BetStoreFile } from "../agent/lib/types.ts";

const seedPath = path.resolve(process.cwd(), "data/seed-bets.json");
const raw = await readFile(seedPath, "utf8");
const parsed = JSON.parse(raw) as BetStoreFile;
if (parsed.version !== 1 || !Array.isArray(parsed.bets)) {
  throw new Error("Invalid seed file");
}
await replaceAll(parsed.bets);
console.log(`Loaded ${parsed.bets.length} seed bets into ${storePath()}`);
