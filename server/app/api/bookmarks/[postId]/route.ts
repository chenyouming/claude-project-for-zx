import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getAuthUserId } from "@/app/lib/auth";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ postId: string }> }) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const { postId } = await params;

  await prisma.bookmark.deleteMany({ where: { userId, postId } });
  await prisma.post.update({ where: { id: postId }, data: { bookmarkCount: { decrement: 1 } } });

  return NextResponse.json({ bookmarked: false });
}
