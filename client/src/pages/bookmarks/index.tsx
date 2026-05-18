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
