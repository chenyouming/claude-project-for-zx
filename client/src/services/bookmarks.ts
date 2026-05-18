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
