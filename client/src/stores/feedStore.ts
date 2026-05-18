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
  pendingStageId: string | null;
  setStages: (stages: Stage[]) => void;
  setStage: (stageId: string | null) => void;
  setTab: (tab: string) => void;
  setPendingStage: (stageId: string | null) => void;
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
  pendingStageId: null,

  setStages: (stages) => set({ stages }),

  setStage: (stageId) => {
    set({ activeStageId: stageId, page: 1, posts: [] });
    get().loadPosts(true);
  },

  setTab: (tab) => {
    set({ activeTab: tab, page: 1, posts: [] });
    get().loadPosts(true);
  },

  setPendingStage: (stageId) => set({ pendingStageId: stageId }),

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
