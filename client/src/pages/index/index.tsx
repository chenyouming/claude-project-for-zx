import { useEffect, useState } from "react";
import { View, Text, ScrollView } from "@tarojs/components";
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
  const { posts, loading, stages, activeStageId, activeTab, pendingStageId, setStages, setStage, setTab, setPendingStage, loadPosts, refresh, hasMore } = useFeedStore();
  const user = useUserStore((s) => s.user);
  const loadBookmarks = useBookmarkStore((s) => s.load);

  useEffect(() => {
    fetchStages().then(({ stages }) => setStages(stages));
    loadPosts(true);
    if (user) loadBookmarks();
  }, []);

  useDidShow(() => {
    if (pendingStageId) {
      setStage(pendingStageId);
      setPendingStage(null);
    }
  });

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleScrollToLower = () => {
    if (!loading && hasMore) {
      loadPosts();
    }
  };

  const goSearch = () => Taro.navigateTo({ url: "/pages/discover/index" });
  const goProfile = () => Taro.navigateTo({ url: "/pages/profile/index" });

  return (
    <View className="page-container home-page">
      {/* Header */}
      <View className="home-header">
        <Text className="home-header__title">装修避坑指南</Text>
        <View className="home-header__actions">
          <View className="home-header__search" onClick={goSearch}>
            <Text className="home-header__search-icon">🔍</Text>
            <Text className="home-header__search-text">搜索</Text>
          </View>
          <View className="home-header__profile" onClick={goProfile}>
            <Text className="home-header__profile-icon">👤</Text>
          </View>
        </View>
      </View>

      {/* Stage Selector */}
      <StageSelector stages={stages} activeId={activeStageId} onChange={(id) => setStage(id)} />

      {/* Category Tabs */}
      <CategoryTabs tabs={TABS} active={activeTab} onChange={(tab) => setTab(tab)} />

      {/* Feed List */}
      <ScrollView
        className="home-feed"
        scrollY
        refresherEnabled
        refresherTriggered={refreshing}
        onRefresherRefresh={handleRefresh}
        onScrollToLower={handleScrollToLower}
        lowerThreshold={100}
      >
        {posts.map((post) => (
          <FeedCard key={post.id} post={post} />
        ))}
        {loading && <View className="home-feed__loading"><Text>加载中...</Text></View>}
        {!loading && posts.length === 0 && (
          <View className="home-feed__empty"><Text>暂无内容</Text></View>
        )}
        {!loading && !hasMore && posts.length > 0 && (
          <View className="home-feed__end"><Text>没有更多内容了</Text></View>
        )}
      </ScrollView>
    </View>
  );
}
