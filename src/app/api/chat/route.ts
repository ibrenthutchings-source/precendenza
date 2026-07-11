import { NextResponse } from "next/server";
import { getUseCase, saveUseCase } from "@/lib/store";
import { runIntakeTurn, runScreening } from "@/lib/pipeline";

export async function POST(request: Request) {
  const { useCaseId, message } = (await request.json()) as { useCaseId: string; message: string };

  if (!useCaseId || !message) {
    return NextResponse.json({ error: "useCaseId and message are required" }, { status: 400 });
  }

  const record = await getUseCase(useCaseId);
  if (!record) {
    return NextResponse.json({ error: "Use case not found" }, { status: 404 });
  }

  record.conversation.push({ role: "user", content: message });

  const { reply, intake } = await runIntakeTurn(record.conversation);

  if (intake) {
    record.conversation.push({
      role: "assistant",
      content: reply || "Thanks — that's everything I need. Running the governance screening now.",
    });
    record.intake = intake;
    record.status = "screened";
    record.screening = await runScreening(intake);
  } else {
    record.conversation.push({ role: "assistant", content: reply });
  }

  record.updatedAt = new Date().toISOString();
  await saveUseCase(record);

  return NextResponse.json(record);
}
