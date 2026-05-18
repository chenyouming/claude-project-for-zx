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
