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
