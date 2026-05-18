import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getAuthUserId } from "@/app/lib/auth";

export async function GET() {
  const userId = await getAuthUserId();
  if (!userId) {
    return NextResponse.json({ user: null });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, nickname: true, avatar: true, stageId: true },
  });

  return NextResponse.json({ user });
}
