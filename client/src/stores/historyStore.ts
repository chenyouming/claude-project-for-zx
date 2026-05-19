import { create } from "zustand";
import type { Post } from "../types";

const STORAGE_KEY = "browse_history";

function loadFromStorage(): Post[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(posts: Post[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts.slice(0, 50)));
}

interface HistoryState {
  posts: Post[];
  load: () => void;
  add: (post: Post) => void;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  posts: [],

  load: () => {
    set({ posts: loadFromStorage() });
  },

  add: (post: Post) => {
    const current = get().posts;
    const filtered = current.filter((p) => p.id !== post.id);
    const updated = [post, ...filtered].slice(0, 50);
    saveToStorage(updated);
    set({ posts: updated });
  },
}));
