import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getAuthUserId } from "@/app/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const post = await prisma.post.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
    include: {
      category: true,
      stage: true,
      tags: { include: { tag: true } },
    },
  });

  if (!post) {
    return NextResponse.json({ error: "内容不存在" }, { status: 404 });
  }

  const userId = await getAuthUserId();
  let isBookmarked = false;
  if (userId) {
    const bm = await prisma.bookmark.findUnique({
      where: { userId_postId: { userId, postId: id } },
    });
    isBookmarked = !!bm;
  }

  return NextResponse.json({
    id: post.id,
    title: post.title,
    summary: post.summary,
    body: post.body,
    coverImageUrl: post.coverImageUrl,
    category: post.category,
    stage: post.stage,
    tags: post.tags.map((t) => t.tag),
    viewCount: post.viewCount,
    likeCount: post.likeCount,
    bookmarkCount: post.bookmarkCount,
    publishedAt: post.publishedAt,
    isBookmarked,
  });
}
