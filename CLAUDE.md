# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

装修避坑指南 (Renovation Pitfalls Guide) — a content feed app for home renovation tips. Two sub-projects:

- **`server/`** — Next.js 15 backend (App Router), REST JSON API, SQLite via Prisma, JWT cookie auth
- **`client/`** — Taro 4.0 cross-platform frontend (React 18, H5 + WeChat Mini Program), Zustand stores, NutUI component library, Sass

## Common Commands

### Server (`server/`)

```bash
cd server
npm run dev           # Start dev server (Next.js, default port 3000)
npm run build          # Production build
npm run lint           # ESLint
npm run db:migrate     # Run Prisma migrations
npm run db:seed        # Seed database
npm run db:studio      # Open Prisma Studio GUI
```

### Client (`client/`)

```bash
cd client
npm run dev:h5         # Taro H5 dev server (port 10086)
npm run dev:weapp      # Taro WeChat Mini Program dev
npm run build:h5        # Production H5 build
```

## Architecture

### Backend (Next.js App Router)

- **Auth**: JWT tokens via `jose`, stored in HTTP-only `auth-token` cookie. `lib/auth.ts` provides `signToken`, `verifyToken`, `getAuthUserId` (reads cookie from request). Login/register in `api/auth/`, protected routes call `getAuthUserId()`.
- **Database**: SQLite file at `prisma/dev.db`. Prisma client singleton in `lib/prisma.ts` (cached on `globalThis` in dev).
- **API routes**: All under `app/api/` — `auth/` (login/register/me), `posts/`, `categories/`, `stages/`, `bookmarks/`, `user/` (stage, categories). Standard Next.js route handlers exporting `GET`/`POST`/`DELETE`.
- **CORS**: Configured in `next.config.ts` — allows `http://localhost:10086` (the Taro dev server).

### Frontend (Taro 4.0)

- **Pages**: `pages/index/index` (home feed), `pages/detail/index` (post detail), `pages/profile/index`, `pages/bookmarks/index`, `pages/login/index`. Defined in `app.config.ts`.
- **Components**: `StageSelector` (renovation phase filter), `CategoryTabs` (content type tabs), `FeedCard` (post card), `TabBar` (bottom nav).
- **State management**: Zustand stores in `stores/` — `userStore` (auth state, login/register/logout), `feedStore` (post list, pagination, stage/tab filters), `bookmarkStore`, `historyStore`.
- **API layer**: `services/api.ts` exports a generic `request<T>()` wrapper that prepends `/api`, sets JSON headers, sends credentials. Domain services (`auth.ts`, `posts.ts`, `bookmarks.ts`, etc.) call this wrapper.
- **Styling**: Sass (`.scss` files co-located with components/pages).

### Data Model (Prisma)

- `User` — has bookmarks, preferred categories, current renovation stage
- `Category` — post categories (slug, icon, sortOrder)
- `Stage` — renovation phases (slug, icon, sortOrder)
- `ContentTag` — tag with color
- `Post` — belongs to Category + Stage, has many tags, body stored as string
- `PostContentTag` — many-to-many join (post ↔ tag)
- `Bookmark` — unique per user+post pair
- `UserCategory` — unique per user+category pair (user's preferred categories)
