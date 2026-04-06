import { NextRequest, NextResponse } from "next/server";
import { initStore, getAllServices, addService, upsertService } from "@/lib/store";
import { performHealthCheck } from "@/lib/healthCheck";

export async function GET() {
  await initStore();
  return NextResponse.json(getAllServices());
}

export async function POST(req: NextRequest) {
  await initStore();
  const body = await req.json();
  const { name, url } = body as { name?: string; url?: string };

  if (!name || !url) {
    return NextResponse.json({ error: "name and url are required" }, { status: 400 });
  }

  const id = addService(name.trim(), url.trim());
  // Run first health check before responding
  const health = await performHealthCheck(id, name.trim(), url.trim());
  upsertService(health);

  return NextResponse.json(health, { status: 201 });
}
