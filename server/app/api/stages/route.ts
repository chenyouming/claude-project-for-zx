import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
  const stages = await prisma.stage.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ stages });
}
