import { NextResponse } from "next/server";
import { getUseCase } from "@/lib/store";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await getUseCase(id);
  if (!record) {
    return NextResponse.json({ error: "Use case not found" }, { status: 404 });
  }
  return NextResponse.json(record);
}
