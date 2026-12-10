import { NextResponse } from "next/server";
import { checkDatabase } from "@/shared/db/health";

export const dynamic = "force-dynamic";

export async function GET() {
  const healthy = await checkDatabase();
  if (healthy) {
    return NextResponse.json({ status: "ok" }, { status: 200 });
  }
  return NextResponse.json({ status: "error" }, { status: 503 });
}
