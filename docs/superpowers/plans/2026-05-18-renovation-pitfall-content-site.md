# 装修避坑内容站 H5 版 — 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个装修避坑内容 H5 网站，支持桌面+移动端浏览，含用户系统、内容信息流、分类浏览、收藏、个性化推荐。

**Architecture:** Taro 4 React H5 前端 + Next.js 15 API 后端，前后端分离。Prisma ORM 连接 PostgreSQL。客户端通过 REST API 获取数据和认证。

**Tech Stack:** Taro 4, React 18, TypeScript, NutUI, Zustand, Next.js 15, Prisma, PostgreSQL, bcryptjs, jose (JWT)

---

## File Structure

```
E:\claude-project\
  client/                          # Taro 4 H5 前端
    src/
      app.tsx                      # 应用入口
      app.config.ts                # 页面路由 + TabBar 配置
      app.scss                     # 全局样式
      pages/
        index/                     # 首页 Feed
          index.tsx
          index.scss
        discover/                  # 搜索/发现页
          index.tsx
          index.scss
        detail/                    # 内容详情页
          index.tsx
          index.scss
        profile/                   # 个人主页
          index.tsx
          index.scss
        bookmarks/                 # 我的收藏
          index.tsx
          index.scss
        login/                     # 登录/注册
          index.tsx
          index.scss
      components/
        FeedCard/                  # 左文右图内容卡片
          index.tsx
          index.scss
        StageSelector/             # 装修阶段横向选择器
          index.tsx
          index.scss
        CategoryTabs/              # 内容分类标签栏
          index.tsx
          index.scss
        PostCard/                  # 详情页底部互动栏
          index.tsx
          index.scss
      stores/
        userStore.ts               # 用户状态（登录/信息/阶段）
        feedStore.ts               # 内容列表+筛选状态
        bookmarkStore.ts           # 收藏状态
      services/
        api.ts                     # API 基础请求封装
        auth.ts                    # 登录/注册 API
        posts.ts                   # 内容列表/详情 API
        bookmarks.ts               # 收藏 API
        categories.ts              # 分类/阶段 API
        user.ts                    # 用户信息 API
      types/
        index.ts                   # 公共类型定义

  server/                          # Next.js 15 API 后端
    package.json
    tsconfig.json
    next.config.ts
    prisma/
      schema.prisma                # 数据库 Schema
      seed.ts                      # 种子数据脚本
    app/
      api/
        auth/
          register/route.ts        # POST /api/auth/register
          login/route.ts           # POST /api/auth/login
          me/route.ts              # GET /api/auth/me
        posts/
          route.ts                 # GET /api/posts (列表)
          [id]/
            route.ts               # GET /api/posts/:id (详情)
        categories/
          route.ts                 # GET /api/categories
        stages/
          route.ts                 # GET /api/stages
        bookmarks/
          route.ts                 # GET/POST /api/bookmarks
          [postId]/
            route.ts               # DELETE /api/bookmarks/:postId
        user/
          stage/route.ts           # PUT /api/user/stage
          categories/route.ts      # GET/PUT /api/user/categories
      lib/
        prisma.ts                  # Prisma 单例
        auth.ts                    # JWT 签发/验证
        middleware.ts              # 认证中间件
```

---

## Phase 1: 项目初始化

### Task 1: 创建项目目录结构

**Files:**
- Create: `client/package.json`
- Create: `server/package.json`

- [ ] **Step 1: 创建目录**

```bash
mkdir -p E:\claude-project\client E:\claude-project\server
```

- [ ] **Step 2: 初始化 Taro 项目 (client)**

```bash
cd E:\claude-project\client
npm init -y
npm install @tarojs/cli@4
npx taro init . \
  --name renovation-pitfalls \
  --typescript \
  --template react \
  --css scss \
  --compiler webpack5 \
  --no-git
```

手动修正 `client/package.json`，确保核心依赖：

```json
{
  "name": "renovation-pitfalls-client",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev:h5": "taro build --type h5 --watch",
    "build:h5": "taro build --type h5",
    "dev:weapp": "taro build --type weapp --watch"
  },
  "dependencies": {
    "@tarojs/components": "4.0.0",
    "@tarojs/taro": "4.0.0",
    "@tarojs/router": "4.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@nutui/nutui-react-taro": "^2.6.0",
    "zustand": "^4.5.0"
  },
  "devDependencies": {
    "@tarojs/cli": "4.0.0",
    "@tarojs/webpack5-runner": "4.0.0",
    "typescript": "^5.3.0",
    "sass": "^1.69.0",
    "@types/react": "^18.2.0"
  }
}
```

- [ ] **Step 3: 初始化 Next.js 项目 (server)**

```bash
cd E:\claude-project\server
npx create-next-app@15 . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --no-turbopack
npm install prisma @prisma/client bcryptjs jose
npm install -D @types/bcryptjs ts-node
```

- [ ] **Step 4: 确认两端都能启动**

```bash
cd E:\claude-project\client && npm run dev:h5
# 应输出: 本地地址 http://localhost:10086

cd E:\claude-project\server && npm run dev
# 应输出: 本地地址 http://localhost:3000
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: scaffold Taro H5 client and Next.js API server"
```

---

### Task 2: 数据库 Schema + 种子数据

**Files:**
- Create: `server/prisma/schema.prisma`
- Create: `server/prisma/seed.ts`
- Create: `server/.env`

- [ ] **Step 1: 创建 .env**

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/renovation_pitfalls"
JWT_SECRET="dev-secret-change-in-production"
```

- [ ] **Step 2: 编写 Prisma Schema**

```prisma
// server/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  nickname     String
  avatar       String?
  stageId      String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  bookmarks      Bookmark[]
  userCategories UserCategory[]
}

model Category {
  id        String @id @default(cuid())
  name      String
  slug      String @unique
  icon      String
  sortOrder Int    @default(0)

  posts    Post[]
  stages   Stage[]
}

model Stage {
  id        String @id @default(cuid())
  name      String
  slug      String @unique
  icon      String
  sortOrder Int    @default(0)

  posts Post[]
}

model ContentTag {
  id    String @id @default(cuid())
  name  String
  slug  String @unique
  color String @default("#ff6b6b")

  posts PostContentTag[]
}

model Post {
  id            String   @id @default(cuid())
  title         String
  summary       String
  body          String
  coverImageUrl String?
  categoryId    String
  stageId       String
  viewCount     Int      @default(0)
  likeCount     Int      @default(0)
  bookmarkCount Int      @default(0)
  publishedAt   DateTime @default(now())
  createdAt     DateTime @default(now())

  category Category @relation(fields: [categoryId], references: [id])
  stage    Stage    @relation(fields: [stageId], references: [id])
  tags     PostContentTag[]

  bookmarks Bookmark[]
}

model PostContentTag {
  id     String     @id @default(cuid())
  postId String
  tagId  String

  post Post       @relation(fields: [postId], references: [id])
  tag  ContentTag @relation(fields: [tagId], references: [id])

  @@unique([postId, tagId])
}

model Bookmark {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id])
  post Post @relation(fields: [postId], references: [id])

  @@unique([userId, postId])
}

model UserCategory {
  id         String   @id @default(cuid())
  userId     String
  categoryId String
  createdAt  DateTime @default(now())

  user     User     @relation(fields: [userId], references: [id])
  category Category @relation(fields: [categoryId], references: [id])

  @@unique([userId, categoryId])
}
```

- [ ] **Step 3: 推送到数据库**

```bash
cd E:\claude-project\server
npx prisma db push
npx prisma generate
```

- [ ] **Step 4: 编写种子数据脚本**

```typescript
// server/prisma/seed.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 装修阶段
  const stages = await Promise.all([
    prisma.stage.create({ data: { name: "准备阶段", slug: "preparation", icon: "📝", sortOrder: 1 } }),
    prisma.stage.create({ data: { name: "水电改造", slug: "electrical", icon: "⚡", sortOrder: 2 } }),
    prisma.stage.create({ data: { name: "泥瓦阶段", slug: "masonry", icon: "🧱", sortOrder: 3 } }),
    prisma.stage.create({ data: { name: "木工阶段", slug: "carpentry", icon: "🪵", sortOrder: 4 } }),
    prisma.stage.create({ data: { name: "油漆阶段", slug: "painting", icon: "🎨", sortOrder: 5 } }),
    prisma.stage.create({ data: { name: "软装入场", slug: "furnishing", icon: "🛋️", sortOrder: 6 } }),
  ]);

  // 内容类型标签
  const tags = await Promise.all([
    prisma.contentTag.create({ data: { name: "避坑", slug: "pitfall", color: "#d63031" } }),
    prisma.contentTag.create({ data: { name: "省钱", slug: "saving", color: "#0984e3" } }),
    prisma.contentTag.create({ data: { name: "清单", slug: "checklist", color: "#00b894" } }),
    prisma.contentTag.create({ data: { name: "干货", slug: "tips", color: "#6c5ce7" } }),
    prisma.contentTag.create({ data: { name: "材料", slug: "material", color: "#e17055" } }),
  ]);

  // 内容分类
  const categories = await Promise.all([
    prisma.category.create({ data: { name: "水电改造", slug: "electrical", icon: "⚡", sortOrder: 1 } }),
    prisma.category.create({ data: { name: "瓷砖地板", slug: "flooring", icon: "🧱", sortOrder: 2 } }),
    prisma.category.create({ data: { name: "油漆墙面", slug: "painting", icon: "🎨", sortOrder: 3 } }),
    prisma.category.create({ data: { name: "全屋定制", slug: "customization", icon: "🏠", sortOrder: 4 } }),
    prisma.category.create({ data: { name: "收房验房", slug: "inspection", icon: "✅", sortOrder: 5 } }),
    prisma.category.create({ data: { name: "软装搭配", slug: "furnishing", icon: "🛋️", sortOrder: 6 } }),
    prisma.category.create({ data: { name: "合同预算", slug: "budget", icon: "💰", sortOrder: 7 } }),
  ]);

  // 示例文章
  const posts = [
    {
      title: "水电走顶还是走地？对比完这 3 点再也不纠结",
      summary: "工长说走顶好维修，但其实走地对普通家庭来说更划算更耐用…",
      body: `装修到了水电改造这一步，几乎所有业主都会面临一个灵魂拷问：**水管走顶还是走地？**工长通常推荐走顶，理由是好维修。但走顶真的适合你家吗？

**💰 价格对比**
走顶比走地多花 **40%-60%** 的材料费和人工费。以一个普通 100㎡ 户型为例，走地约 4000 元，走顶约 6500 元。

**🛡️ 安全性**
走顶的水管长期暴露在空气中，北方冬天甚至可能冻裂。走地的水管埋在水泥里，寿命更长。

**🔧 维修便利度**
这是走顶最大的卖点——漏水了掀开吊顶就能修。但 PPR 水管正常使用 **寿命 50 年**，在你有生之年大概率根本不需要修。

**✅ 结论**
**普通家庭走地就够了。**除非你家有地暖、或者住在老旧小区（管道井已经老化），否则多花那 2500 块不如加到开关插座预算上。`,
      coverImageUrl: null,
      categorySlug: "electrical",
      stageSlug: "electrical",
      tagSlug: "pitfall",
    },
    {
      title: "装修预算表曝光：我家 120 平只花了 12 万",
      summary: "全屋定制报价 8 万？我跑了 5 家工厂，最后只花了 3 万…",
      body: `装修最怕的就是预算失控。我家 120 平，从开工到入住总共花了 **12.6 万**，比朋友家同户型省了近 8 万。

**💡 省钱第一招：全屋定制找工厂直营**
品牌店报价 8 万，我直接找到本地工厂，同样板材只要 3.2 万。

**💡 省钱第二招：瓷砖去批发市场**
品牌瓷砖店里 200/㎡的同款，批发市场 60/㎡拿下。

**💡 省钱第三招：灯具网购**
全屋灯具网购不到 2000，实体店同款报价 5000+。

**📋 完整预算一览**
水电改造：8500 | 瓷砖：6200 | 木工：18000 | 油漆：5000 | 全屋定制：32000 | 软装：18000 | 家电：25000 | 其他杂项：13000

**总花费：12.6 万**`,
      coverImageUrl: null,
      categorySlug: "budget",
      stageSlug: "preparation",
      tagSlug: "saving",
    },
    {
      title: "收房验房这 12 项不检查，入住后必后悔",
      summary: "开发商最怕你检查这 12 个地方，特别是第 7 条…",
      body: `收房那一刻，很多人只顾着开心，却忘了检查这些关键项目。等入住了再发现问题，维修费分分钟上万。

**1. 墙面空鼓检查**
拿个小锤子敲墙面，听声音。空鼓面积超过 20cm×20cm 必须返工。

**2. 地面平整度**
用 2 米靠尺检查，误差超过 3mm 必须整改。

**3. 门窗密封性**
拿张 A4 纸夹在门窗缝里，能轻松抽出来说明密封不行。

**4-12 项省略...**

**🚨 最关键的一项：卫生间闭水试验**
提前一天堵住地漏，放水 2-3cm 深，24 小时后楼下看看有没有渗水。这是开发商最怕你检查的项目，因为修起来特别麻烦。`,
      coverImageUrl: null,
      categorySlug: "inspection",
      stageSlug: "preparation",
      tagSlug: "checklist",
    },
    {
      title: "谁说美缝一定要找师傅？自己动手省 2000",
      summary: "美缝师傅报价 3000 块，我花 80 买材料，效果一模一样…",
      body: `瓷砖铺完，美缝师傅来看了一眼，报价 3000。我觉得太贵，决定自己来！

**🛠️ 需要准备的材料**
美缝剂 ×5 支（80 元）、胶枪（25 元）、阴阳角工具（15 元）、美工刀（0元，家里有）

**📝 步骤**
1. 清缝：用美工刀把缝隙里的水泥刮干净
2. 打胶：胶枪匀速推进，不用太快
3. 压缝：用阴阳角工具压平滑
4. 铲胶：12 小时后用铲刀把多余的铲掉

**总结：成本不到 150，省了 2800+。**关键是效果自己和师傅做的没有明显差别。`,
      coverImageUrl: null,
      categorySlug: "flooring",
      stageSlug: "masonry",
      tagSlug: "saving",
    },
    {
      title: "乳胶漆颜色怎么选？这 5 个网红色绝不出错",
      summary: "全屋做了 12 天功课，最终选了这 5 个色号，每个来家里的人都说好看…",
      body: `选乳胶漆颜色大概是装修中最让人纠结的事了。我做了大量功课，最终定了这 5 个颜色。

**🎨 推荐色号**

**客厅：奶油白（立邦 NN0031-4）**
最安全的色号，百搭且显空间大。

**主卧：奶咖色（多乐士 10YY 73/042）**
温暖治愈，非常适合睡眠环境。

**儿童房：灰蓝色（立邦 NN7820-3）**
男女宝都适合，耐看且显干净。

**📌 刷漆提醒**
拿到色卡一定要在自家墙上看！店里的灯光和你家的采光完全不一样，同样色号刷出来可能差两个色度。`,
      coverImageUrl: null,
      categorySlug: "painting",
      stageSlug: "painting",
      tagSlug: "tips",
    },
    {
      title: "装修合同这 6 个坑，签之前一定要划掉",
      summary: "看不懂合同？这 6 句话让你至少少花 2 万冤枉钱…",
      body: `装修合同密密麻麻，普通人根本看不懂。但这 6 个条款一定要特别留意。

**🔴 坑 1：按建筑面积算价格**
很多公司按建筑面积报价，但实际施工面积只占 70% 左右。要求改成套内面积。

**🔴 坑 2：水电改造按实结算**
这是最坑的条款！水电改造必须约定一口价，否则工长会故意多走线。

**🔴 坑 3：材料清单不写型号**
合同中必须写清楚每项材料的具体品牌和型号，不然进场时给你换便宜货。

**🔴 坑 4：没有工期延期的违约金**
必须写明每延期一天赔偿多少（建议 100-200 元/天）。

**🔴 坑 5：增项金额上限**
必须约定增项不超过总价的 5%，超出部分施工方承担。

**🔴 坑 6：售后范围模糊**
明确保修期限：水电 5 年，墙面 2 年。`,
      coverImageUrl: null,
      categorySlug: "budget",
      stageSlug: "preparation",
      tagSlug: "pitfall",
    },
  ];

  for (const p of posts) {
    const category = categories.find((c) => c.slug === p.categorySlug)!;
    const stage = stages.find((s) => s.slug === p.stageSlug)!;
    const tag = tags.find((t) => t.slug === p.tagSlug)!;

    await prisma.post.create({
      data: {
        title: p.title,
        summary: p.summary,
        body: p.body,
        coverImageUrl: p.coverImageUrl,
        categoryId: category.id,
        stageId: stage.id,
        publishedAt: new Date(),
        viewCount: Math.floor(Math.random() * 10000),
        likeCount: Math.floor(Math.random() * 500),
        tags: { create: [{ tagId: tag.id }] },
      },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

```json
// server/package.json 添加 seed 脚本
{
  "prisma": {
    "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
  }
}
```

- [ ] **Step 5: 运行种子数据**

```bash
cd E:\claude-project\server
npx prisma db seed
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add database schema and seed data"
```

---

## Phase 2: 后端 API

### Task 3: Prisma 单例 + JWT 工具

**Files:**
- Create: `server/app/lib/prisma.ts`
- Create: `server/app/lib/auth.ts`

- [ ] **Step 1: Prisma 单例**

```typescript
// server/app/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

- [ ] **Step 2: JWT 工具**

```typescript
// server/app/lib/auth.ts
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
const COOKIE_NAME = "auth-token";

export async function signToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.sub as string;
  } catch {
    return null;
  }
}

export async function getAuthUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function setAuthCookie(token: string): string {
  return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`;
}

export function clearAuthCookie(): string {
  return `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`;
}
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add prisma singleton and JWT auth utilities"
```

---

### Task 4: 认证 API（注册/登录/获取当前用户）

**Files:**
- Create: `server/app/api/auth/register/route.ts`
- Create: `server/app/api/auth/login/route.ts`
- Create: `server/app/api/auth/me/route.ts`

- [ ] **Step 1: 注册接口**

```typescript
// server/app/api/auth/register/route.ts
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
```

- [ ] **Step 2: 登录接口**

```typescript
// server/app/api/auth/login/route.ts
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import { signToken, setAuthCookie } from "@/app/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
  }

  const token = await signToken(user.id);
  const res = NextResponse.json({ user: { id: user.id, email: user.email, nickname: user.nickname } });
  res.headers.set("Set-Cookie", setAuthCookie(token));
  return res;
}
```

- [ ] **Step 3: 当前用户接口**

```typescript
// server/app/api/auth/me/route.ts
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
```

- [ ] **Step 4: 验证 API——用 curl 测试**

```bash
# 启动 server
cd E:\claude-project\server && npm run dev

# 测试注册
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456","nickname":"测试用户"}'

# 测试登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'

# 测试获取当前用户（带 cookie）
curl http://localhost:3000/api/auth/me \
  -H "Cookie: auth-token=<上一步返回的token>"
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add auth API (register/login/me)"
```

---

### Task 5: 内容 API（列表/详情）+ 分类/阶段 API

**Files:**
- Create: `server/app/api/posts/route.ts`
- Create: `server/app/api/posts/[id]/route.ts`
- Create: `server/app/api/categories/route.ts`
- Create: `server/app/api/stages/route.ts`

- [ ] **Step 1: 内容列表接口**

```typescript
// server/app/api/posts/route.ts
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

  // 如果已登录，标记哪些已被收藏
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
```

- [ ] **Step 2: 内容详情接口**

```typescript
// server/app/api/posts/[id]/route.ts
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
```

- [ ] **Step 3: 分类和阶段接口**

```typescript
// server/app/api/categories/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ categories });
}
```

```typescript
// server/app/api/stages/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
  const stages = await prisma.stage.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ stages });
}
```

- [ ] **Step 4: 用 curl 验证**

```bash
curl http://localhost:3000/api/posts
curl http://localhost:3000/api/posts?stageId=<id>
curl http://localhost:3000/api/posts?category=electrical
curl http://localhost:3000/api/posts/<post-id>
curl http://localhost:3000/api/categories
curl http://localhost:3000/api/stages
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add posts/categories/stages API"
```

---

### Task 6: 收藏 API + 用户设置 API

**Files:**
- Create: `server/app/api/bookmarks/route.ts`
- Create: `server/app/api/bookmarks/[postId]/route.ts`
- Create: `server/app/api/user/stage/route.ts`
- Create: `server/app/api/user/categories/route.ts`

- [ ] **Step 1: 收藏列表 + 添加收藏**

```typescript
// server/app/api/bookmarks/route.ts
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
```

- [ ] **Step 2: 取消收藏**

```typescript
// server/app/api/bookmarks/[postId]/route.ts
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
```

- [ ] **Step 3: 用户设置 API**

```typescript
// server/app/api/user/stage/route.ts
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
```

```typescript
// server/app/api/user/categories/route.ts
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
```

- [ ] **Step 4: 验证收藏 API**

```bash
# 先登录获取 cookie
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}' -c cookies.txt

# 添加收藏
curl -X POST http://localhost:3000/api/bookmarks \
  -H "Content-Type: application/json" \
  -d '{"postId":"<post-id>"}' -b cookies.txt

# 获取收藏列表
curl http://localhost:3000/api/bookmarks -b cookies.txt

# 取消收藏
curl -X DELETE http://localhost:3000/api/bookmarks/<post-id> -b cookies.txt
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add bookmarks and user settings API"
```

---

## Phase 3: 前端基础

### Task 7: Taro 项目基础配置 + 类型定义 + API 服务层

**Files:**
- Modify: `client/src/app.config.ts`
- Modify: `client/src/app.tsx`
- Create: `client/src/types/index.ts`
- Create: `client/src/services/api.ts`
- Create: `client/src/services/auth.ts`
- Create: `client/src/services/posts.ts`
- Create: `client/src/services/bookmarks.ts`
- Create: `client/src/services/categories.ts`
- Create: `client/src/services/user.ts`

- [ ] **Step 1: app.config.ts——配置页面路由和 TabBar**

```typescript
// client/src/app.config.ts
export default defineAppConfig({
  pages: [
    "pages/index/index",
    "pages/discover/index",
    "pages/detail/index",
    "pages/profile/index",
    "pages/bookmarks/index",
    "pages/login/index",
  ],
  window: {
    backgroundTextStyle: "light",
    navigationBarBackgroundColor: "#fff",
    navigationBarTitleText: "装修避坑指南",
    navigationBarTextStyle: "black",
  },
  tabBar: {
    color: "#999",
    selectedColor: "#ff6b6b",
    backgroundColor: "#fff",
    borderStyle: "white",
    list: [
      { pagePath: "pages/index/index", text: "首页", iconPath: "", selectedIconPath: "" },
      { pagePath: "pages/discover/index", text: "发现", iconPath: "", selectedIconPath: "" },
      { pagePath: "pages/profile/index", text: "我的", iconPath: "", selectedIconPath: "" },
    ],
  },
});
```

- [ ] **Step 2: 类型定义**

```typescript
// client/src/types/index.ts
export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder: number;
}

export interface Stage {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sortOrder: number;
}

export interface ContentTag {
  id: string;
  name: string;
  slug: string;
  color: string;
}

export interface Post {
  id: string;
  title: string;
  summary: string;
  body?: string;
  coverImageUrl: string | null;
  category: Category;
  stage: Stage;
  tags: ContentTag[];
  viewCount: number;
  likeCount: number;
  bookmarkCount: number;
  publishedAt: string;
  isBookmarked: boolean;
}

export interface User {
  id: string;
  email: string;
  nickname: string;
  avatar: string | null;
  stageId: string | null;
}

export interface PaginatedResponse<T> {
  posts: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

- [ ] **Step 3: API 基础封装**

```typescript
// client/src/services/api.ts
const BASE_URL = "http://localhost:3000/api";

export async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${path}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    credentials: "include",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "请求失败" }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json();
}
```

- [ ] **Step 4: 各 API 服务模块**

```typescript
// client/src/services/auth.ts
import { request } from "./api";
import type { User } from "../types";

export function register(email: string, password: string, nickname: string) {
  return request<{ user: User }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, nickname }),
  });
}

export function login(email: string, password: string) {
  return request<{ user: User }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function fetchMe() {
  return request<{ user: User | null }>("/auth/me");
}
```

```typescript
// client/src/services/posts.ts
import { request } from "./api";
import type { Post, PaginatedResponse } from "../types";

export function fetchPosts(params: {
  stageId?: string;
  category?: string;
  tag?: string;
  search?: string;
  page?: number;
}) {
  const sp = new URLSearchParams();
  if (params.stageId) sp.set("stageId", params.stageId);
  if (params.category) sp.set("category", params.category);
  if (params.tag) sp.set("tag", params.tag);
  if (params.search) sp.set("search", params.search);
  if (params.page) sp.set("page", String(params.page));

  const qs = sp.toString();
  return request<PaginatedResponse<Post>>(`/posts${qs ? `?${qs}` : ""}`);
}

export function fetchPost(id: string) {
  return request<Post>(`/posts/${id}`);
}
```

```typescript
// client/src/services/bookmarks.ts
import { request } from "./api";
import type { Post } from "../types";

export function fetchBookmarks() {
  return request<{ bookmarks: { id: string; createdAt: string; post: Post }[] }>("/bookmarks");
}

export function addBookmark(postId: string) {
  return request<{ bookmarked: boolean }>("/bookmarks", {
    method: "POST",
    body: JSON.stringify({ postId }),
  });
}

export function removeBookmark(postId: string) {
  return request<{ bookmarked: boolean }>(`/bookmarks/${postId}`, {
    method: "DELETE",
  });
}
```

```typescript
// client/src/services/categories.ts
import { request } from "./api";
import type { Category, Stage } from "../types";

export function fetchCategories() {
  return request<{ categories: Category[] }>("/categories");
}

export function fetchStages() {
  return request<{ stages: Stage[] }>("/stages");
}
```

```typescript
// client/src/services/user.ts
import { request } from "./api";
import type { Category } from "../types";

export function updateUserStage(stageId: string) {
  return request<{ success: boolean }>("/user/stage", {
    method: "PUT",
    body: JSON.stringify({ stageId }),
  });
}

export function updateUserCategories(categoryIds: string[]) {
  return request<{ success: boolean }>("/user/categories", {
    method: "PUT",
    body: JSON.stringify({ categoryIds }),
  });
}

export function fetchUserCategories() {
  return request<{ categories: Category[] }>("/user/categories");
}
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add Taro config, types, and API service layer"
```

---

### Task 8: Zustand 状态管理 + 全局样式

**Files:**
- Create: `client/src/stores/userStore.ts`
- Create: `client/src/stores/feedStore.ts`
- Create: `client/src/stores/bookmarkStore.ts`
- Modify: `client/src/app.tsx`
- Create: `client/src/app.scss`

- [ ] **Step 1: 用户状态**

```typescript
// client/src/stores/userStore.ts
import { create } from "zustand";
import type { User } from "../types";
import { fetchMe, login as loginApi, register as registerApi } from "../services/auth";

interface UserState {
  user: User | null;
  loading: boolean;
  checkAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, nickname: string) => Promise<void>;
  logout: () => void;
  setStage: (stageId: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  loading: true,

  checkAuth: async () => {
    try {
      const { user } = await fetchMe();
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  login: async (email, password) => {
    const { user } = await loginApi(email, password);
    set({ user });
  },

  register: async (email, password, nickname) => {
    const { user } = await registerApi(email, password, nickname);
    set({ user });
  },

  logout: () => set({ user: null }),

  setStage: (stageId) => {
    set((s) => (s.user ? { user: { ...s.user, stageId } } : {}));
  },
}));
```

- [ ] **Step 2: 内容 Feed 状态**

```typescript
// client/src/stores/feedStore.ts
import { create } from "zustand";
import type { Post, Stage } from "../types";
import { fetchPosts } from "../services/posts";

interface FeedState {
  posts: Post[];
  loading: boolean;
  activeStageId: string | null;
  activeTab: string;
  stages: Stage[];
  page: number;
  hasMore: boolean;
  setStages: (stages: Stage[]) => void;
  setStage: (stageId: string | null) => void;
  setTab: (tab: string) => void;
  loadPosts: (reset?: boolean) => Promise<void>;
  refresh: () => Promise<void>;
}

export const useFeedStore = create<FeedState>((set, get) => ({
  posts: [],
  loading: false,
  activeStageId: null,
  activeTab: "recommend",
  stages: [],
  page: 1,
  hasMore: true,

  setStages: (stages) => set({ stages }),

  setStage: (stageId) => {
    set({ activeStageId: stageId, page: 1, posts: [] });
    get().loadPosts(true);
  },

  setTab: (tab) => {
    set({ activeTab: tab, page: 1, posts: [] });
    get().loadPosts(true);
  },

  loadPosts: async (reset = false) => {
    const { activeStageId, activeTab, page, loading } = get();
    if (loading) return;

    set({ loading: true });
    try {
      const params: any = { page: reset ? 1 : page };
      if (activeStageId) params.stageId = activeStageId;
      if (activeTab !== "recommend") params.tag = activeTab;

      const { posts } = await fetchPosts(params);
      set((s) => ({
        posts: reset ? posts : [...s.posts, ...posts],
        page: reset ? 2 : s.page + 1,
        hasMore: posts.length >= 20,
      }));
    } finally {
      set({ loading: false });
    }
  },

  refresh: async () => {
    set({ page: 1, posts: [] });
    await get().loadPosts(true);
  },
}));
```

- [ ] **Step 3: 收藏状态**

```typescript
// client/src/stores/bookmarkStore.ts
import { create } from "zustand";
import type { Post } from "../types";
import { fetchBookmarks, addBookmark as addBm, removeBookmark as removeBm } from "../services/bookmarks";

interface BookmarkState {
  bookmarks: { id: string; createdAt: string; post: Post }[];
  loading: boolean;
  load: () => Promise<void>;
  add: (postId: string) => Promise<void>;
  remove: (postId: string) => Promise<void>;
  isBookmarked: (postId: string) => boolean;
}

export const useBookmarkStore = create<BookmarkState>((set, get) => ({
  bookmarks: [],
  loading: false,

  load: async () => {
    set({ loading: true });
    try {
      const { bookmarks } = await fetchBookmarks();
      set({ bookmarks });
    } finally {
      set({ loading: false });
    }
  },

  add: async (postId) => {
    await addBm(postId);
    await get().load();
  },

  remove: async (postId) => {
    await removeBm(postId);
    await get().load();
  },

  isBookmarked: (postId) => {
    return get().bookmarks.some((b) => b.post.id === postId);
  },
}));
```

- [ ] **Step 4: 应用入口 + 全局样式**

```typescript
// client/src/app.tsx
import { useEffect } from "react";
import { useUserStore } from "./stores/userStore";
import "./app.scss";

export default function App(props: any) {
  const checkAuth = useUserStore((s) => s.checkAuth);

  useEffect(() => {
    checkAuth();
  }, []);

  return props.children;
}
```

```scss
// client/src/app.scss
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background: #f8f9fa;
  color: #333;
  -webkit-font-smoothing: antialiased;
}

// 桌面端居中 + 最大宽度
.page-container {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background: #fff;
}

// 滚动条隐藏（横向滑动标签用）
.scroll-hide {
  &::-webkit-scrollbar {
    display: none;
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add Zustand stores and global styles"
```

---

## Phase 4: 共享组件

### Task 9: FeedCard 组件（左文右图内容卡片）

**Files:**
- Create: `client/src/components/FeedCard/index.tsx`
- Create: `client/src/components/FeedCard/index.scss`

- [ ] **Step 1: FeedCard 组件代码**

```typescript
// client/src/components/FeedCard/index.tsx
import { View, Text, Image } from "@tarojs/components";
import Taro from "@tarojs/taro";
import type { Post } from "../../types";
import "./index.scss";

interface Props {
  post: Post;
  showCategory?: boolean;
}

export default function FeedCard({ post, showCategory = true }: Props) {
  const goDetail = () => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${post.id}` });
  };

  const mainTag = post.tags[0];
  const tagConfig: Record<string, { icon: string; color: string }> = {
    pitfall: { icon: "🔴", color: "#ffe0e0" },
    saving: { icon: "💡", color: "#e8f4fd" },
    checklist: { icon: "📋", color: "#f0fff0" },
    tips: { icon: "📌", color: "#f5f0ff" },
    material: { icon: "🧱", color: "#fff5f0" },
  };
  const tagInfo = mainTag ? tagConfig[mainTag.slug] || tagConfig.pitfall : tagConfig.pitfall;
  const timeAgo = formatTimeAgo(post.publishedAt);

  return (
    <View className="feed-card" onClick={goDetail}>
      <View className="feed-card__body">
        <View className="feed-card__meta">
          {mainTag && (
            <Text
              className="feed-card__tag"
              style={{ background: tagInfo.color, color: mainTag.color }}
            >
              {tagInfo.icon} {mainTag.name}
            </Text>
          )}
          {showCategory && post.category && (
            <Text className="feed-card__category">{post.category.name}</Text>
          )}
        </View>
        <Text className="feed-card__title">{post.title}</Text>
        <Text className="feed-card__summary">{post.summary}</Text>
        <View className="feed-card__stats">
          <Text>👁 {formatCount(post.viewCount)}</Text>
          <Text>❤️ {formatCount(post.likeCount)}</Text>
          <Text>💬 {formatCount(post.bookmarkCount)}</Text>
          <Text>{timeAgo}</Text>
        </View>
      </View>
      <View className="feed-card__image">
        {post.coverImageUrl ? (
          <Image src={post.coverImageUrl} mode="aspectFill" className="feed-card__img" />
        ) : (
          <View className="feed-card__placeholder">
            <Text>{post.stage?.icon || "🏠"}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function formatCount(n: number): string {
  if (n >= 10000) return (n / 1000).toFixed(1) + "k";
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return String(n);
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "今天";
  if (days === 1) return "昨天";
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  return `${Math.floor(days / 30)}月前`;
}
```

- [ ] **Step 2: FeedCard 样式**

```scss
// client/src/components/FeedCard/index.scss
.feed-card {
  display: flex;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 6px;
  }

  &__tag {
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 11px;
  }

  &__category {
    font-size: 11px;
    color: #aaa;
  }

  &__title {
    font-size: 16px;
    font-weight: 700;
    line-height: 1.4;
    margin-bottom: 6px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__summary {
    font-size: 13px;
    color: #888;
    line-height: 1.5;
    margin-bottom: 8px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__stats {
    display: flex;
    gap: 12px;
    font-size: 12px;
    color: #aaa;
  }

  &__image {
    width: 100px;
    height: 100px;
    border-radius: 8px;
    flex-shrink: 0;
    overflow: hidden;
  }

  &__img {
    width: 100%;
    height: 100%;
  }

  &__placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    background: linear-gradient(135deg, #a18cd1, #fbc2eb);
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add FeedCard component"
```

---

### Task 10: StageSelector + CategoryTabs 组件

**Files:**
- Create: `client/src/components/StageSelector/index.tsx`
- Create: `client/src/components/StageSelector/index.scss`
- Create: `client/src/components/CategoryTabs/index.tsx`
- Create: `client/src/components/CategoryTabs/index.scss`

- [ ] **Step 1: StageSelector 组件**

```typescript
// client/src/components/StageSelector/index.tsx
import { View, Text, ScrollView } from "@tarojs/components";
import type { Stage } from "../../types";
import "./index.scss";

interface Props {
  stages: Stage[];
  activeId: string | null;
  onChange: (stageId: string | null) => void;
}

export default function StageSelector({ stages, activeId, onChange }: Props) {
  return (
    <View className="stage-selector">
      <Text className="stage-selector__label">📍 选择装修阶段，看最相关的避坑内容</Text>
      <ScrollView className="stage-selector__list scroll-hide" scrollX>
        <Text
          className={`stage-selector__item ${activeId === null ? "stage-selector__item--active" : ""}`}
          onClick={() => onChange(null)}
        >
          全部
        </Text>
        {stages.map((s) => (
          <Text
            key={s.id}
            className={`stage-selector__item ${activeId === s.id ? "stage-selector__item--active" : ""}`}
            onClick={() => onChange(s.id)}
          >
            {s.icon} {s.name}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}
```

```scss
// client/src/components/StageSelector/index.scss
.stage-selector {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 12px;
  margin: 12px 16px;

  &__label {
    font-size: 12px;
    color: #999;
    margin-bottom: 8px;
    display: block;
  }

  &__list {
    display: flex;
    gap: 6px;
    white-space: nowrap;
  }

  &__item {
    display: inline-block;
    padding: 5px 12px;
    border-radius: 16px;
    font-size: 12px;
    background: #fff;
    border: 1px solid #ddd;
    color: #666;
    flex-shrink: 0;

    &--active {
      background: #ff6b6b;
      color: #fff;
      border-color: #ff6b6b;
    }
  }
}
```

- [ ] **Step 2: CategoryTabs 组件**

```typescript
// client/src/components/CategoryTabs/index.tsx
import { View, Text } from "@tarojs/components";
import "./index.scss";

interface Tab {
  key: string;
  label: string;
}

interface Props {
  tabs: Tab[];
  active: string;
  onChange: (key: string) => void;
}

export default function CategoryTabs({ tabs, active, onChange }: Props) {
  return (
    <View className="category-tabs">
      {tabs.map((tab) => (
        <Text
          key={tab.key}
          className={`category-tabs__item ${active === tab.key ? "category-tabs__item--active" : ""}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </Text>
      ))}
    </View>
  );
}
```

```scss
// client/src/components/CategoryTabs/index.scss
.category-tabs {
  display: flex;
  gap: 16px;
  padding: 0 16px;
  border-bottom: 1px solid #f0f0f0;
  background: #fff;

  &__item {
    padding-bottom: 10px;
    font-size: 15px;
    color: #888;

    &--active {
      color: #ff6b6b;
      font-weight: 600;
      border-bottom: 2px solid #ff6b6b;
    }
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add StageSelector and CategoryTabs components"
```

---

## Phase 5: 页面实现

### Task 11: 首页 Feed 页面

**Files:**
- Create: `client/src/pages/index/index.tsx`
- Create: `client/src/pages/index/index.scss`

- [ ] **Step 1: 首页代码**

```typescript
// client/src/pages/index/index.tsx
import { useEffect } from "react";
import { View, Text } from "@tarojs/components";
import Taro, { useDidShow } from "@tarojs/taro";
import { useFeedStore } from "../../stores/feedStore";
import { useUserStore } from "../../stores/userStore";
import { useBookmarkStore } from "../../stores/bookmarkStore";
import { fetchStages } from "../../services/categories";
import StageSelector from "../../components/StageSelector";
import CategoryTabs from "../../components/CategoryTabs";
import FeedCard from "../../components/FeedCard";
import "./index.scss";

const TABS = [
  { key: "recommend", label: "🔥 推荐" },
  { key: "pitfall", label: "避坑" },
  { key: "saving", label: "省钱" },
  { key: "checklist", label: "清单" },
  { key: "material", label: "材料" },
];

export default function HomePage() {
  const { posts, loading, stages, activeStageId, activeTab, setStages, setStage, setTab, loadPosts, refresh } = useFeedStore();
  const user = useUserStore((s) => s.user);
  const loadBookmarks = useBookmarkStore((s) => s.load);

  useEffect(() => {
    fetchStages().then(({ stages }) => setStages(stages));
    loadPosts(true);
    if (user) loadBookmarks();
  }, []);

  useDidShow(() => {
    // 从其他页面返回时刷新
  });

  const goSearch = () => Taro.navigateTo({ url: "/pages/discover/index" });
  const goProfile = () => Taro.navigateTo({ url: "/pages/profile/index" });

  const handleStageChange = (stageId: string | null) => {
    setStage(stageId);
  };

  const handleTabChange = (tab: string) => {
    setTab(tab);
  };

  return (
    <View className="page-container">
      {/* Header */}
      <View className="home-header">
        <Text className="home-header__title">🏠 装修避坑指南</Text>
        <View className="home-header__actions">
          <Text className="home-header__icon" onClick={goSearch}>🔍</Text>
          <Text className="home-header__icon" onClick={goProfile}>👤</Text>
        </View>
      </View>

      {/* Stage Selector */}
      <StageSelector stages={stages} activeId={activeStageId} onChange={handleStageChange} />

      {/* Category Tabs */}
      <CategoryTabs tabs={TABS} active={activeTab} onChange={handleTabChange} />

      {/* Feed List */}
      <View className="home-feed">
        {posts.map((post) => (
          <FeedCard key={post.id} post={post} />
        ))}
        {loading && <View className="home-feed__loading"><Text>加载中...</Text></View>}
        {!loading && posts.length === 0 && (
          <View className="home-feed__empty"><Text>暂无内容</Text></View>
        )}
      </View>
    </View>
  );
}
```

```scss
// client/src/pages/index/index.scss
.home-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 16px 0;

  &__title {
    font-size: 22px;
    font-weight: 800;
  }

  &__actions {
    display: flex;
    gap: 12px;
  }

  &__icon {
    font-size: 20px;
  }
}

.home-feed {
  &__loading, &__empty {
    text-align: center;
    padding: 40px 0;
    color: #999;
    font-size: 14px;
  }
}
```

- [ ] **Step 2: 启动并验证首页**

```bash
cd E:\claude-project\client && npm run dev:h5
# 打开 http://localhost:10086
# 确认: 看到顶部标题、阶段选择器、分类标签、内容列表
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add home feed page"
```

---

### Task 12: 内容详情页

**Files:**
- Create: `client/src/pages/detail/index.tsx`
- Create: `client/src/pages/detail/index.scss`

- [ ] **Step 1: 详情页代码**

```typescript
// client/src/pages/detail/index.tsx
import { useEffect, useState } from "react";
import { View, Text, Image } from "@tarojs/components";
import Taro, { useRouter } from "@tarojs/taro";
import { fetchPost } from "../../services/posts";
import { useBookmarkStore } from "../../stores/bookmarkStore";
import { useUserStore } from "../../stores/userStore";
import type { Post } from "../../types";
import "./index.scss";

export default function DetailPage() {
  const router = useRouter();
  const { id } = router.params;
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const user = useUserStore((s) => s.user);
  const { add, remove, isBookmarked } = useBookmarkStore();

  useEffect(() => {
    if (!id) return;
    fetchPost(id).then((p) => {
      setPost(p);
      setLoading(false);
    });
  }, [id]);

  const handleBookmark = () => {
    if (!user) {
      Taro.navigateTo({ url: "/pages/login/index" });
      return;
    }
    if (!post) return;
    if (isBookmarked(post.id)) {
      remove(post.id);
    } else {
      add(post.id);
    }
  };

  const handleShare = () => {
    // Taro 分享
  };

  const goBack = () => Taro.navigateBack();

  if (loading) return <View className="page-container"><View className="detail-loading">加载中...</View></View>;
  if (!post) return <View className="page-container"><View className="detail-loading">内容不存在</View></View>;

  const mainTag = post.tags[0];
  const bookmarked = isBookmarked(post.id);

  return (
    <View className="page-container">
      {/* Header */}
      <View className="detail-header">
        <Text className="detail-header__back" onClick={goBack}>←</Text>
        <Text className="detail-header__title">避坑详情</Text>
        <Text className="detail-header__action" onClick={handleShare}>⋯</Text>
      </View>

      {/* Cover */}
      <View className="detail-cover">
        {post.coverImageUrl ? (
          <Image src={post.coverImageUrl} mode="aspectFill" className="detail-cover__img" />
        ) : (
          <View className="detail-cover__placeholder"><Text>{post.stage?.icon || "🏠"}</Text></View>
        )}
      </View>

      {/* Content */}
      <View className="detail-body">
        {/* Tags */}
        <View className="detail-tags">
          {mainTag && (
            <Text className="detail-tags__item" style={{ background: `${mainTag.color}20`, color: mainTag.color }}>
              {mainTag.name === "避坑" ? "🔴" : mainTag.name === "省钱" ? "💡" : mainTag.name === "清单" ? "📋" : mainTag.name === "干货" ? "📌" : "🧱"} {mainTag.name}
            </Text>
          )}
          <Text className="detail-tags__item detail-tags__item--cat">{post.category.name}</Text>
        </View>

        {/* Title */}
        <Text className="detail-title">{post.title}</Text>

        {/* Meta */}
        <View className="detail-meta">
          <Text>👁 {post.viewCount} 次阅读</Text>
          <Text>·</Text>
          <Text>{formatTimeAgo(post.publishedAt)}</Text>
        </View>

        {/* Body */}
        <View className="detail-content" dangerouslySetInnerHTML={{ __html: formatBody(post.body!) }} />
      </View>

      {/* Bottom Bar */}
      <View className="detail-bar">
        <View className="detail-bar__item">
          <Text className="detail-bar__icon">❤️</Text>
          <Text className="detail-bar__text">{post.likeCount}</Text>
        </View>
        <View className={`detail-bar__item ${bookmarked ? "detail-bar__item--active" : ""}`} onClick={handleBookmark}>
          <Text className="detail-bar__icon">{bookmarked ? "📑" : "📑"}</Text>
          <Text className="detail-bar__text">{bookmarked ? "已收藏" : "收藏"}</Text>
        </View>
        <View className="detail-bar__item">
          <Text className="detail-bar__icon">💬</Text>
          <Text className="detail-bar__text">评论</Text>
        </View>
        <View className="detail-bar__item" onClick={handleShare}>
          <Text className="detail-bar__icon">🔗</Text>
          <Text className="detail-bar__text">分享</Text>
        </View>
      </View>
    </View>
  );
}

function formatBody(body: string): string {
  return body
    .split("\n\n")
    .map((p) => {
      if (p.startsWith("**") && p.includes("**")) {
        const clean = p.replace(/\*\*/g, "");
        return `<p style="font-size:17px;font-weight:700;margin:16px 0 8px;">${clean}</p>`;
      }
      return `<p style="font-size:15px;color:#333;line-height:1.8;margin-bottom:12px;">${p.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")}</p>`;
    })
    .join("");
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "今天";
  if (days === 1) return "昨天";
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  return `${Math.floor(days / 30)}月前`;
}
```

```scss
// client/src/pages/detail/index.scss
.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #f5f5f5;

  &__back { font-size: 22px; }
  &__title { font-size: 15px; font-weight: 600; }
}

.detail-cover {
  height: 220px;
  background: linear-gradient(135deg, #a18cd1, #fbc2eb);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 64px;

  &__img { width: 100%; height: 100%; }
}

.detail-body {
  padding: 16px;
}

.detail-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;

  &__item {
    padding: 3px 10px;
    border-radius: 12px;
    font-size: 12px;

    &--cat {
      background: #f5f5f5;
      color: #666;
    }
  }
}

.detail-title {
  font-size: 20px;
  font-weight: 800;
  line-height: 1.4;
  margin-bottom: 12px;
}

.detail-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #aaa;
  margin-bottom: 16px;
}

.detail-content {
  margin-bottom: 24px;
}

.detail-bar {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
  background: #fff;
  position: sticky;
  bottom: 0;

  &__item {
    text-align: center;
    &--active { color: #ff6b6b; }
  }

  &__icon { font-size: 20px; display: block; }
  &__text { font-size: 12px; color: #888; }
}

.detail-loading {
  text-align: center;
  padding: 40px 0;
  color: #999;
}
```

- [ ] **Step 2: 从首页点击卡片验证**

```bash
# 首页已运行在 http://localhost:10086
# 点击任意 FeedCard，应跳转到详情页
# 确认: 封面、标签、标题、正文、底部互动栏
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add post detail page"
```

---

### Task 13: 搜索/发现页 + 登录页 + 个人主页

**Files:**
- Create: `client/src/pages/discover/index.tsx`
- Create: `client/src/pages/discover/index.scss`
- Create: `client/src/pages/login/index.tsx`
- Create: `client/src/pages/login/index.scss`
- Create: `client/src/pages/profile/index.tsx`
- Create: `client/src/pages/profile/index.scss`
- Create: `client/src/pages/bookmarks/index.tsx`
- Create: `client/src/pages/bookmarks/index.scss`

- [ ] **Step 1: 发现页**

```typescript
// client/src/pages/discover/index.tsx
import { useEffect, useState } from "react";
import { View, Text, Input } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { fetchStages } from "../../services/categories";
import type { Stage } from "../../types";
import "./index.scss";

const HOT_SEARCHES = ["水电改造", "全屋定制", "装修合同陷阱", "乳胶漆怎么选", "瓷砖避坑", "预算怎么算"];

export default function DiscoverPage() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    fetchStages().then(({ stages }) => setStages(stages));
  }, []);

  const handleSearch = () => {
    if (!keyword.trim()) return;
    // 回到首页但带搜索参数（实际可导航到搜索结果页）
    Taro.switchTab({ url: "/pages/index/index" });
  };

  const goStage = (stageId: string) => {
    Taro.switchTab({ url: "/pages/index/index" });
  };

  return (
    <View className="page-container">
      <View className="discover-search">
        <View className="discover-search__bar">
          <Text className="discover-search__icon">🔍</Text>
          <Input
            className="discover-search__input"
            placeholder="搜索避坑关键词..."
            value={keyword}
            onInput={(e) => setKeyword(e.detail.value)}
            onConfirm={handleSearch}
          />
        </View>
      </View>

      <View className="discover-section">
        <Text className="discover-section__title">🔥 热门搜索</Text>
        <View className="discover-tags">
          {HOT_SEARCHES.map((s) => (
            <Text key={s} className="discover-tags__item" onClick={() => setKeyword(s)}>{s}</Text>
          ))}
        </View>
      </View>

      <View className="discover-section">
        <Text className="discover-section__title">📂 按装修阶段浏览</Text>
        <View className="discover-grid">
          {stages.map((s) => (
            <View key={s.id} className="discover-grid__item" onClick={() => goStage(s.id)}>
              <Text className="discover-grid__icon">{s.icon}</Text>
              <Text className="discover-grid__name">{s.name}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
```

```scss
// client/src/pages/discover/index.scss
.discover-search {
  padding: 12px 16px;

  &__bar {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #f5f5f5;
    border-radius: 20px;
    padding: 10px 16px;
  }

  &__icon { font-size: 16px; }

  &__input {
    flex: 1;
    font-size: 14px;
    background: none;
  }
}

.discover-section {
  padding: 0 16px;
  margin-bottom: 20px;

  &__title {
    font-size: 13px;
    color: #999;
    margin-bottom: 10px;
    display: block;
  }
}

.discover-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  &__item {
    background: #fff5f5;
    padding: 6px 14px;
    border-radius: 16px;
    font-size: 13px;
  }
}

.discover-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;

  &__item {
    background: #f8f9fa;
    border-radius: 10px;
    padding: 14px;
    text-align: center;
  }

  &__icon { font-size: 24px; display: block; margin-bottom: 4px; }
  &__name { font-size: 13px; color: #666; }
}
```

- [ ] **Step 2: 登录页**

```typescript
// client/src/pages/login/index.tsx
import { useState } from "react";
import { View, Text, Input, Button } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useUserStore } from "../../stores/userStore";
import "./index.scss";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const login = useUserStore((s) => s.login);
  const register = useUserStore((s) => s.register);

  const handleSubmit = async () => {
    setError("");
    if (!email || !password) { setError("请填写所有必填项"); return; }
    if (isRegister && !nickname) { setError("请填写昵称"); return; }

    try {
      if (isRegister) {
        await register(email, password, nickname);
      } else {
        await login(email, password);
      }
      Taro.navigateBack();
    } catch (e: any) {
      setError(e.message || "操作失败");
    }
  };

  return (
    <View className="page-container">
      <View className="login-form">
        <Text className="login-title">{isRegister ? "注册账号" : "登录"}</Text>
        <Text className="login-subtitle">登录后可收藏内容、个性化推荐</Text>

        {isRegister && (
          <Input className="login-input" placeholder="昵称" value={nickname} onInput={(e) => setNickname(e.detail.value)} />
        )}
        <Input className="login-input" placeholder="邮箱" value={email} onInput={(e) => setEmail(e.detail.value)} />
        <Input className="login-input" placeholder="密码" password value={password} onInput={(e) => setPassword(e.detail.value)} />

        {error && <Text className="login-error">{error}</Text>}

        <Button className="login-btn" onClick={handleSubmit}>
          {isRegister ? "注册" : "登录"}
        </Button>

        <Text className="login-switch" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "已有账号？去登录" : "没有账号？去注册"}
        </Text>
      </View>
    </View>
  );
}
```

```scss
// client/src/pages/login/index.scss
.login-form {
  padding: 40px 24px;
}

.login-title {
  font-size: 24px;
  font-weight: 800;
  display: block;
  margin-bottom: 8px;
}

.login-subtitle {
  font-size: 14px;
  color: #999;
  display: block;
  margin-bottom: 32px;
}

.login-input {
  width: 100%;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 15px;
  margin-bottom: 12px;
}

.login-error {
  color: #ff6b6b;
  font-size: 13px;
  display: block;
  margin-bottom: 12px;
}

.login-btn {
  width: 100%;
  background: #ff6b6b;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 12px;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

.login-switch {
  text-align: center;
  font-size: 14px;
  color: #0984e3;
  display: block;
}
```

- [ ] **Step 3: 个人主页**

```typescript
// client/src/pages/profile/index.tsx
import { useEffect } from "react";
import { View, Text } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useUserStore } from "../../stores/userStore";
import { useBookmarkStore } from "../../stores/bookmarkStore";
import "./index.scss";

export default function ProfilePage() {
  const user = useUserStore((s) => s.user);
  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const loadBookmarks = useBookmarkStore((s) => s.load);

  useEffect(() => {
    if (user) loadBookmarks();
  }, [user]);

  const goLogin = () => Taro.navigateTo({ url: "/pages/login/index" });
  const goBookmarks = () => Taro.navigateTo({ url: "/pages/bookmarks/index" });

  if (!user) {
    return (
      <View className="page-container">
        <View className="profile-guest">
          <Text className="profile-guest__icon">😊</Text>
          <Text className="profile-guest__text">登录后享受个性化推荐</Text>
          <View className="profile-guest__btn" onClick={goLogin}>登录 / 注册</View>
        </View>
      </View>
    );
  }

  const stageNames: Record<string, string> = {
    preparation: "准备阶段", electrical: "水电改造", masonry: "泥瓦阶段",
    carpentry: "木工阶段", painting: "油漆阶段", furnishing: "软装入场",
  };

  return (
    <View className="page-container">
      {/* Header */}
      <View className="profile-header">
        <View className="profile-avatar"><Text>😊</Text></View>
        <Text className="profile-nickname">{user.nickname}</Text>
        <Text className="profile-stage">
          📍 正在装修：{user.stageId ? stageNames[user.stageId] || "未设置" : "未设置阶段"}
        </Text>
      </View>

      {/* Stats */}
      <View className="profile-stats">
        <View className="profile-stats__item">
          <Text className="profile-stats__num">{bookmarks.length}</Text>
          <Text className="profile-stats__label">收藏</Text>
        </View>
        <View className="profile-stats__item">
          <Text className="profile-stats__num">3</Text>
          <Text className="profile-stats__label">关注话题</Text>
        </View>
        <View className="profile-stats__item">
          <Text className="profile-stats__num">7</Text>
          <Text className="profile-stats__label">浏览记录</Text>
        </View>
      </View>

      {/* Menu */}
      <View className="profile-menu">
        <View className="profile-menu__item" onClick={goBookmarks}>
          <Text>📑 我的收藏</Text><Text className="profile-menu__arrow">›</Text>
        </View>
        <View className="profile-menu__item">
          <Text>🏷️ 关注的话题</Text><Text className="profile-menu__arrow">›</Text>
        </View>
        <View className="profile-menu__item">
          <Text>📍 我的装修阶段</Text><Text className="profile-menu__stage">水电改造 ›</Text>
        </View>
        <View className="profile-menu__item">
          <Text>👁 浏览历史</Text><Text className="profile-menu__arrow">›</Text>
        </View>
        <View className="profile-menu__item">
          <Text>⚙️ 设置</Text><Text className="profile-menu__arrow">›</Text>
        </View>
      </View>
    </View>
  );
}
```

```scss
// client/src/pages/profile/index.scss
.profile-guest {
  text-align: center;
  padding: 80px 24px;

  &__icon { font-size: 64px; display: block; margin-bottom: 16px; }
  &__text { font-size: 15px; color: #888; display: block; margin-bottom: 24px; }
  &__btn {
    display: inline-block;
    background: #ff6b6b;
    color: #fff;
    padding: 10px 32px;
    border-radius: 20px;
    font-size: 15px;
    font-weight: 600;
  }
}

.profile-header {
  background: linear-gradient(135deg, #ff6b6b, #ee5a24);
  padding: 32px 16px 24px;
  text-align: center;
  color: #fff;
}

.profile-avatar {
  width: 64px;
  height: 64px;
  background: #ffffff30;
  border-radius: 50%;
  margin: 0 auto 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.profile-nickname {
  font-size: 18px;
  font-weight: 700;
}

.profile-stage {
  font-size: 13px;
  opacity: 0.8;
  margin-top: 6px;
}

.profile-stats {
  display: flex;
  justify-content: space-around;
  padding: 16px;
  border-bottom: 8px solid #f8f9fa;

  &__item { text-align: center; }
  &__num { font-size: 18px; font-weight: 700; display: block; }
  &__label { font-size: 11px; color: #999; }
}

.profile-menu {
  &__item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 16px;
    border-bottom: 1px solid #f8f8f8;
    font-size: 14px;
  }

  &__arrow { color: #ccc; }
  &__stage { font-size: 13px; color: #ff6b6b; }
}
```

- [ ] **Step 4: 收藏页**

```typescript
// client/src/pages/bookmarks/index.tsx
import { useEffect } from "react";
import { View, Text } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useBookmarkStore } from "../../stores/bookmarkStore";
import { useUserStore } from "../../stores/userStore";
import FeedCard from "../../components/FeedCard";
import "./index.scss";

export default function BookmarksPage() {
  const user = useUserStore((s) => s.user);
  const { bookmarks, loading, load } = useBookmarkStore();

  useEffect(() => {
    if (!user) {
      Taro.navigateTo({ url: "/pages/login/index" });
      return;
    }
    load();
  }, [user]);

  return (
    <View className="page-container">
      <View className="bookmarks-header">
        <Text className="bookmarks-header__back" onClick={() => Taro.navigateBack()}>←</Text>
        <Text className="bookmarks-header__title">我的收藏</Text>
        <View />
      </View>
      {loading && <View className="bookmarks-loading">加载中...</View>}
      {!loading && bookmarks.length === 0 && (
        <View className="bookmarks-empty">还没有收藏内容</View>
      )}
      {bookmarks.map((b) => (
        <FeedCard key={b.id} post={b.post} showCategory />
      ))}
    </View>
  );
}
```

```scss
// client/src/pages/bookmarks/index.scss
.bookmarks-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #f5f5f5;

  &__back { font-size: 22px; }
  &__title { font-size: 15px; font-weight: 600; }
}

.bookmarks-loading, .bookmarks-empty {
  text-align: center;
  padding: 40px 0;
  color: #999;
  font-size: 14px;
}
```

- [ ] **Step 5: 验证所有页面**

```bash
# 1. 首页 http://localhost:10086 - 确认内容列表展示、阶段选择、分类切换
# 2. 点击发现 Tab → 确认搜索框、热门搜索、阶段网格
# 3. 点击内容卡片 → 确认详情页展示
# 4. 点击我的 Tab → 确认个人主页
# 5. 点击登录 → 确认注册/登录页面
# 6. 登录后 → 确认收藏功能
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add discover, login, profile, bookmarks pages"
```

---

## Phase 6: 集成收尾

### Task 14: 下拉刷新 + 加载更多 + 响应式桌面适配

**Files:**
- Modify: `client/src/pages/index/index.tsx`
- Modify: `client/src/pages/index/index.scss`
- Modify: `client/src/app.scss`

- [ ] **Step 1: 首页加入下拉刷新和加载更多**

在 `client/src/pages/index/index.tsx` 中修改 Feed 列表：

```typescript
// 在 return 的 Feed List 部分，将原有简单列表替换为:
import { ScrollView } from "@tarojs/components";

// ...

<ScrollView
  className="home-feed__scroll"
  scrollY
  refresherEnabled
  refresherTriggered={loading}
  onRefresherRefresh={refresh}
  onScrollToLower={() => loadPosts()}
>
  {posts.map((post) => (
    <FeedCard key={post.id} post={post} />
  ))}
  {loading && <View className="home-feed__loading"><Text>加载中...</Text></View>}
  {!loading && posts.length > 0 && !useFeedStore.getState().hasMore && (
    <View className="home-feed__loading"><Text>— 没有更多了 —</Text></View>
  )}
  {!loading && posts.length === 0 && (
    <View className="home-feed__empty"><Text>暂无内容</Text></View>
  )}
</ScrollView>
```

- [ ] **Step 2: 响应式桌面适配**

在 `client/src/app.scss` 末尾追加：

```scss
// 桌面端：居中 + 最大宽度 + 阴影
@media (min-width: 769px) {
  body {
    background: #f0f0f0;
  }

  .page-container {
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.08);
    border-radius: 8px;
    margin: 20px auto;
    overflow: hidden;
  }
}
```

- [ ] **Step 3: 验证桌面端**

```bash
# 在 PC 浏览器中打开 http://localhost:10086
# 确认: 内容居中显示、最大宽度 480px、有阴影效果
# 缩小浏览器宽度到手机尺寸: 确认全宽自适应
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add pull-to-refresh, load-more, and desktop responsive layout"
```

---

### Task 15: API CORS 配置 + 端到端集成验证

**Files:**
- Modify: `server/next.config.ts`

- [ ] **Step 1: CORS 配置**

```typescript
// server/next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "http://localhost:10086" },
          { key: "Access-Control-Allow-Methods", value: "GET,DELETE,PATCH,POST,PUT" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
        ],
      },
    ];
  },
};

export default nextConfig;
```

- [ ] **Step 2: 端到端验证清单**

```bash
# 启动后端
cd E:\claude-project\server && npm run dev

# 启动前端
cd E:\claude-project\client && npm run dev:h5

# 验证流程:
# 1. 打开 http://localhost:10086 → 首页加载内容列表 ✓
# 2. 切换装修阶段 → 列表筛选更新 ✓
# 3. 切换分类标签 → 列表筛选更新 ✓
# 4. 点击卡片 → 进入详情页 ✓
# 5. 详情页显示完整内容 ✓
# 6. 点击收藏（未登录）→ 跳转登录页 ✓
# 7. 注册新用户 → 登录成功 → 返回上一页 ✓
# 8. 点击收藏 → 收藏成功 ✓
# 9. 下拉刷新 → 列表重新加载 ✓
# 10. 上滑加载更多 ✓
# 11. 发现页 → 搜索框 + 热门搜索 + 阶段网格 ✓
# 12. 个人主页 → 个人信息 + 统计数据 ✓
# 13. 我的收藏页 → 已收藏内容列表 ✓
# 14. 桌面浏览器 → 居中显示 + 阴影 ✓
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add CORS config and final integration"
```

---

## 验证检查清单

完成所有任务后，确认以下功能：

- [ ] 首页：阶段选择器 + 分类标签 + 内容信息流
- [ ] 详情页：封面 + 标签 + 标题 + 正文 + 互动栏
- [ ] 发现页：搜索 + 热门搜索 + 阶段网格
- [ ] 登录/注册：表单 + 验证 + 跳转
- [ ] 个人主页：信息展示（登录/未登录两种状态）
- [ ] 收藏：添加/取消/列表展示
- [ ] 分类筛选 + 标签切换
- [ ] 下拉刷新 + 加载更多
- [ ] 桌面端响应式适配
