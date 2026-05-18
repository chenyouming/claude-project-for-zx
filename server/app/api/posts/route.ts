import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getAuthUserId } from "@/app/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const stageId = searchParams.get("stageId");
  const categorySlug = searchParams.get("category");
  const tag = searchParams.get("tag");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = 20;

  const where: any = {};

  if (stageId) where.stageId = stageId;
  if (categorySlug) where.category = { slug: categorySlug };
  if (tag) where.tags = { some: { tag: { slug: tag } } };
  if (search) where.title = { contains: search };

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      include: {
        category: true,
        stage: true,
        tags: { include: { tag: true } },
      },
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.post.count({ where }),
  ]);

  const userId = await getAuthUserId();
  let bookmarkedPostIds: string[] = [];
  if (userId) {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId, postId: { in: posts.map((p) => p.id) } },
    });
    bookmarkedPostIds = bookmarks.map((b) => b.postId);
  }

  const result = posts.map((post) => ({
    id: post.id,
    title: post.title,
    summary: post.summary,
    coverImageUrl: post.coverImageUrl,
    category: post.category,
    stage: post.stage,
    tags: post.tags.map((t) => t.tag),
    viewCount: post.viewCount,
    likeCount: post.likeCount,
    bookmarkCount: post.bookmarkCount,
    publishedAt: post.publishedAt,
    isBookmarked: bookmarkedPostIds.includes(post.id),
  }));

  return NextResponse.json({ posts: result, total, page, pageSize });
}
