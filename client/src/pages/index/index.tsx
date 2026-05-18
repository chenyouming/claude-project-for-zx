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
  const { posts, loading, stages, activeStageId, activeTab, setStages, setStage, setTab, loadPosts } = useFeedStore();
  const user = useUserStore((s) => s.user);
  const loadBookmarks = useBookmarkStore((s) => s.load);

  useEffect(() => {
    fetchStages().then(({ stages }) => setStages(stages));
    loadPosts(true);
    if (user) loadBookmarks();
  }, []);

  useDidShow(() => {
    // Refresh when returning from other pages
  });

  const goSearch = () => Taro.navigateTo({ url: "/pages/discover/index" });
  const goProfile = () => Taro.navigateTo({ url: "/pages/profile/index" });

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
      <StageSelector stages={stages} activeId={activeStageId} onChange={(id) => setStage(id)} />

      {/* Category Tabs */}
      <CategoryTabs tabs={TABS} active={activeTab} onChange={(tab) => setTab(tab)} />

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
