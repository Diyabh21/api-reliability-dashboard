import { NextRequest, NextResponse } from "next/server";
import { initStore, deleteService } from "@/lib/store";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await initStore();
  const deleted = deleteService(params.id);
  if (!deleted) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
