import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getAuthUserId } from "@/app/lib/auth";

export async function GET() {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const userCategories = await prisma.userCategory.findMany({
    where: { userId },
    include: { category: true },
  });

  return NextResponse.json({ categories: userCategories.map((uc) => uc.category) });
}

export async function PUT(req: NextRequest) {
  const userId = await getAuthUserId();
  if (!userId) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const { categoryIds } = await req.json();

  await prisma.userCategory.deleteMany({ where: { userId } });
  if (categoryIds.length > 0) {
    await prisma.userCategory.createMany({
      data: categoryIds.map((categoryId: string) => ({ userId, categoryId })),
    });
  }

  return NextResponse.json({ success: true });
}
