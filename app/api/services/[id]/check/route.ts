import { NextRequest, NextResponse } from "next/server";
import { initStore, getService, upsertService } from "@/lib/store";
import { performHealthCheck } from "@/lib/healthCheck";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await initStore();
  const existing = getService(params.id);
  if (!existing) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const health = await performHealthCheck(
    existing.id,
    existing.name,
    existing.url
  );
  upsertService(health);

  return NextResponse.json(health);
}
