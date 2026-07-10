import { promises as fs } from "fs";
import path from "path";
import type { UseCaseRecord } from "@/lib/schemas";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "use-cases.json");

async function readAll(): Promise<UseCaseRecord[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as UseCaseRecord[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

async function writeAll(records: UseCaseRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), "utf-8");
}

export async function listUseCases(): Promise<UseCaseRecord[]> {
  return readAll();
}

export async function getUseCase(id: string): Promise<UseCaseRecord | undefined> {
  const records = await readAll();
  return records.find((r) => r.id === id);
}

export async function saveUseCase(record: UseCaseRecord): Promise<void> {
  const records = await readAll();
  const index = records.findIndex((r) => r.id === record.id);
  if (index === -1) {
    records.push(record);
  } else {
    records[index] = record;
  }
  await writeAll(records);
}
