import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getAuthUserId } from "@/app/lib/auth";

export async function GET() {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId },
    include: {
      post: {
        include: {
          category: true,
          stage: true,
          tags: { include: { tag: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    bookmarks: bookmarks.map((b) => ({
      id: b.id,
      createdAt: b.createdAt,
      post: {
        id: b.post.id,
        title: b.post.title,
        summary: b.post.summary,
        coverImageUrl: b.post.coverImageUrl,
        category: b.post.category,
        stage: b.post.stage,
        tags: b.post.tags.map((t) => t.tag),
        viewCount: b.post.viewCount,
        likeCount: b.post.likeCount,
        bookmarkCount: b.post.bookmarkCount,
        publishedAt: b.post.publishedAt,
        isBookmarked: true,
      },
    })),
  });
}

export async function POST(req: NextRequest) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const { postId } = await req.json();

  const existing = await prisma.bookmark.findUnique({
    where: { userId_postId: { userId, postId } },
  });
  if (existing) {
    return NextResponse.json({ bookmarked: true });
  }

  await prisma.bookmark.create({ data: { userId, postId } });
  await prisma.post.update({ where: { id: postId }, data: { bookmarkCount: { increment: 1 } } });

  return NextResponse.json({ bookmarked: true });
}
