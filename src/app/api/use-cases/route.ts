import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { listUseCases, saveUseCase } from "@/lib/store";
import type { UseCaseRecord } from "@/lib/schemas";

const OPENING_MESSAGE =
  "Let's screen your proposed AI use case. To start, what business area or function is this for, and what's the proposed benefit?";

export async function GET() {
  const records = await listUseCases();
  return NextResponse.json(records);
}

export async function POST() {
  const now = new Date().toISOString();
  const record: UseCaseRecord = {
    id: uuidv4(),
    createdAt: now,
    updatedAt: now,
    status: "intake_in_progress",
    intake: {},
    conversation: [{ role: "assistant", content: OPENING_MESSAGE }],
    stageApprovals: [],
  };
  await saveUseCase(record);
  return NextResponse.json(record);
}
