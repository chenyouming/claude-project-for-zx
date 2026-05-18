import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getAuthUserId } from "@/app/lib/auth";

export async function PUT(req: NextRequest) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const { stageId } = await req.json();
  await prisma.user.update({ where: { id: userId }, data: { stageId } });

  return NextResponse.json({ success: true });
}
