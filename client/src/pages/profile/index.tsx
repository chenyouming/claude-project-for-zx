import { useEffect, useState } from "react";
import { View, Text } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useUserStore } from "../../stores/userStore";
import { useBookmarkStore } from "../../stores/bookmarkStore";
import { useHistoryStore } from "../../stores/historyStore";
import "./index.scss";

export default function ProfilePage() {
  const user = useUserStore((s) => s.user);
  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const loadBookmarks = useBookmarkStore((s) => s.load);
  const { posts: historyPosts, load: loadHistory } = useHistoryStore();

  useEffect(() => {
    if (user) {
      loadBookmarks();
      loadHistory();
    }
  }, [user]);

  const goLogin = () => Taro.navigateTo({ url: "/pages/login/index" });
  const goBookmarks = () => Taro.navigateTo({ url: "/pages/bookmarks/index" });

  if (!user) {
    return (
      <View className="page-container">
        <View className="profile-guest">
          <View className="profile-guest__avatar" />
          <Text className="profile-guest__text">登录后享受个性化推荐</Text>
          <View className="profile-guest__btn" onClick={goLogin}>登录 / 注册</View>
        </View>
      </View>
    );
  }

  const stageNames: Record<string, string> = {
    preparation: "准备阶段", electrical: "水电改造", masonry: "泥瓦阶段",
    carpentry: "木工阶段", painting: "油漆阶段", furnishing: "软装入场",
  };

  return (
    <View className="page-container">
      <View className="profile-header">
        <View className="profile-avatar"><Text>😊</Text></View>
        <Text className="profile-nickname">{user.nickname}</Text>
        <Text className="profile-stage">
          {user.stageId ? stageNames[user.stageId] || "未设置" : "未设置阶段"}
        </Text>
      </View>

      <View className="profile-stats">
        <View className="profile-stats__item" onClick={goBookmarks}>
          <Text className="profile-stats__num">{bookmarks.length}</Text>
          <Text className="profile-stats__label">收藏</Text>
        </View>
        <View className="profile-stats__item" onClick={() => Taro.navigateTo({ url: "/pages/discover/index" })}>
          <Text className="profile-stats__num">6</Text>
          <Text className="profile-stats__label">关注话题</Text>
        </View>
        <View className="profile-stats__item">
          <Text className="profile-stats__num">{historyPosts.length}</Text>
          <Text className="profile-stats__label">浏览记录</Text>
        </View>
      </View>

      <View className="profile-menu">
        <View className="profile-menu__item" onClick={goBookmarks}>
          <Text className="profile-menu__label">我的收藏</Text>
          <Text className="profile-menu__value">{bookmarks.length}篇</Text>
        </View>
        <View className="profile-menu__item" onClick={() => Taro.navigateTo({ url: "/pages/discover/index" })}>
          <Text className="profile-menu__label">关注的话题</Text>
          <Text className="profile-menu__value">去发现页浏览</Text>
        </View>
        <View className="profile-menu__item" onClick={() => Taro.showToast({ title: "功能开发中", icon: "none" })}>
          <Text className="profile-menu__label">我的装修阶段</Text>
          <Text className="profile-menu__stage">{user.stageId ? (stageNames[user.stageId] || "未设置") : "未设置"}</Text>
        </View>
        <View className="profile-menu__item" onClick={() => Taro.showToast({ title: "浏览历史可在统计区查看数量", icon: "none" })}>
          <Text className="profile-menu__label">浏览历史</Text>
          <Text className="profile-menu__value">{historyPosts.length}篇</Text>
        </View>
        <View className="profile-menu__item" onClick={() => Taro.showToast({ title: "功能开发中", icon: "none" })}>
          <Text className="profile-menu__label">设置</Text>
          <Text className="profile-menu__arrow">›</Text>
        </View>
      </View>
    </View>
  );
}
