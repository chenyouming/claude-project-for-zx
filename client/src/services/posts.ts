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
