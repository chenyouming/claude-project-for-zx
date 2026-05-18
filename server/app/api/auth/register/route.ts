import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import { signToken, setAuthCookie } from "@/app/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password, nickname } = await req.json();

  if (!email || !password || !nickname) {
    return NextResponse.json({ error: "缺少必填字段" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "该邮箱已注册" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, passwordHash, nickname },
  });

  const token = await signToken(user.id);
  const res = NextResponse.json({ user: { id: user.id, email: user.email, nickname: user.nickname } });
  res.headers.set("Set-Cookie", setAuthCookie(token));
  return res;
}
