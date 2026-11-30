import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Bet, BetStoreFile, BetStatus } from "./types.ts";

const DEFAULT_RELATIVE_PATH = path.join("data", "bets.json");

let writeQueue: Promise<void> = Promise.resolve();

function defaultPath(): string {
  if (process.env.BETKEEPER_DATA_PATH) {
    return process.env.BETKEEPER_DATA_PATH;
  }
  // Vercel serverless filesystems are ephemeral. Prefer /tmp there unless overridden.
  if (process.env.VERCEL) {
    return path.join("/tmp", "betkeeper-bets.json");
  }
  return path.resolve(process.cwd(), DEFAULT_RELATIVE_PATH);
}

function emptyStore(): BetStoreFile {
  return { version: 1, bets: [] };
}

async function readStore(filePath: string): Promise<BetStoreFile> {
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as BetStoreFile;
    if (parsed?.version !== 1 || !Array.isArray(parsed.bets)) {
      return emptyStore();
    }
    return parsed;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      return emptyStore();
    }
    throw error;
  }
}

async function writeStore(filePath: string, store: BetStoreFile): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.tmp`;
  await writeFile(tmp, `${JSON.stringify(store, null, 2)}\n`, "utf8");
  await rename(tmp, filePath);
}

function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(job, job);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function storePath(): string {
  return defaultPath();
}

export async function listBets(status?: BetStatus): Promise<Bet[]> {
  const store = await readStore(defaultPath());
  const bets = [...store.bets].sort((a, b) => a.reviewAt.localeCompare(b.reviewAt));
  return status ? bets.filter((bet) => bet.status === status) : bets;
}

export async function getBet(idOrTitle: string): Promise<Bet | undefined> {
  const store = await readStore(defaultPath());
  const needle = idOrTitle.trim().toLowerCase();
  return (
    store.bets.find((bet) => bet.id.toLowerCase() === needle) ??
    store.bets.find((bet) => bet.title.toLowerCase() === needle) ??
    store.bets.find((bet) => bet.id.toLowerCase().includes(needle)) ??
    store.bets.find((bet) => bet.title.toLowerCase().includes(needle))
  );
}

export async function upsertBet(bet: Bet): Promise<Bet> {
  return enqueue(async () => {
    const filePath = defaultPath();
    const store = await readStore(filePath);
    const index = store.bets.findIndex((item) => item.id === bet.id);
    if (index === -1) {
      store.bets.push(bet);
    } else {
      store.bets[index] = bet;
    }
    await writeStore(filePath, store);
    return bet;
  });
}

export async function markDueAndOverdue(now = new Date()): Promise<Bet[]> {
  return enqueue(async () => {
    const filePath = defaultPath();
    const store = await readStore(filePath);
    const nowIso = now.toISOString();
    const changed: Bet[] = [];
    for (const bet of store.bets) {
      if (bet.status !== "open" && bet.status !== "iterating") {
        continue;
      }
      if (bet.reviewAt <= nowIso) {
        bet.status = "due";
        bet.updatedAt = nowIso;
        changed.push(bet);
      }
    }
    if (changed.length > 0) {
      await writeStore(filePath, store);
    }
    return changed;
  });
}

export async function replaceAll(bets: Bet[]): Promise<void> {
  return enqueue(async () => {
    await writeStore(defaultPath(), { version: 1, bets });
  });
}

export function newBetId(): string {
  return `bet_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
