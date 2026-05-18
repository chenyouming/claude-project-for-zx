import { useEffect, useState } from "react";
import { View, Text, Input } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useFeedStore } from "../../stores/feedStore";
import { fetchStages } from "../../services/categories";
import type { Stage } from "../../types";
import "./index.scss";

const HOT_SEARCHES = ["水电改造", "全屋定制", "装修合同陷阱", "乳胶漆怎么选", "瓷砖避坑", "预算怎么算"];

export default function DiscoverPage() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [keyword, setKeyword] = useState("");
  const setPendingStage = useFeedStore((s) => s.setPendingStage);

  useEffect(() => {
    fetchStages().then(({ stages }) => setStages(stages));
  }, []);

  const handleSearch = () => {
    if (!keyword.trim()) {
      Taro.showToast({ title: "请输入关键词后点击搜索", icon: "none" });
      return;
    }
    Taro.showToast({ title: "搜索功能开发中", icon: "none" });
  };

  return (
    <View className="page-container">
      <View className="discover-search">
        <View className="discover-search__bar">
          <Text className="discover-search__icon">🔍</Text>
          <Input
            className="discover-search__input"
            placeholder="搜索避坑关键词..."
            value={keyword}
            onInput={(e) => setKeyword(e.detail.value)}
            onConfirm={handleSearch}
          />
        </View>
      </View>

      <View className="discover-section">
        <Text className="discover-section__title">🔥 热门搜索</Text>
        <View className="discover-tags">
          {HOT_SEARCHES.map((s) => (
            <Text key={s} className="discover-tags__item" onClick={() => setKeyword(s)}>{s}</Text>
          ))}
        </View>
      </View>

      <View className="discover-section">
        <Text className="discover-section__title">📂 按装修阶段浏览</Text>
        <View className="discover-grid">
          {stages.map((s) => (
            <View key={s.id} className="discover-grid__item" onClick={() => { setPendingStage(s.id); Taro.switchTab({ url: "/pages/index/index" }); }}>
              <Text className="discover-grid__icon">{s.icon}</Text>
              <Text className="discover-grid__name">{s.name}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
