import { useEffect, useState } from "react";
import { View, Text, Image } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useFeedStore } from "../../stores/feedStore";
import { fetchStages, fetchCategories } from "../../services/categories";
import type { Stage, Category } from "../../types";
import "./index.scss";

const FEATURED_TOPICS = [
  { label: "水电避坑", icon: "⚡", desc: "12篇干货" },
  { label: "预算清单", icon: "💰", desc: "8篇干货" },
  { label: "材料选购", icon: "🧱", desc: "15篇干货" },
  { label: "合同陷阱", icon: "📄", desc: "6篇干货" },
  { label: "验收攻略", icon: "✅", desc: "9篇干货" },
  { label: "软装搭配", icon: "🛋️", desc: "10篇干货" },
];

const COLLECTIONS = [
  { title: "新手装修全流程", desc: "从开工到入住，一步一步带你走", cover: "https://images.unsplash.com/photo-1600585152220-90363fe7e115?w=400&h=240&fit=crop", count: "6篇文章" },
  { title: "装修省钱秘籍", desc: "预算有限也能装出理想的家", cover: "https://images.unsplash.com/photo-1600566753086-5cba76daf55b?w=400&h=240&fit=crop", count: "4篇文章" },
];

export default function DiscoverPage() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const setPendingStage = useFeedStore((s) => s.setPendingStage);

  useEffect(() => {
    fetchStages().then(({ stages: s }) => setStages(s));
    fetchCategories().then(({ categories: c }) => setCategories(c));
  }, []);

  const goStage = (stage: Stage) => {
    setPendingStage(stage.id);
    Taro.switchTab({ url: "/pages/index/index" });
  };

  const goCollection = (keyword: string) => {
    Taro.showToast({ title: keyword + " 合集开发中", icon: "none" });
  };

  return (
    <View className="page-container discover-page">
      {/* 精选合集 */}
      <View className="discover-section">
        <Text className="discover-section__title">精选合集</Text>
        <View className="discover-collections">
          {COLLECTIONS.map((c) => (
            <View key={c.title} className="discover-collections__item" onClick={() => goCollection(c.title)}>
              <View className="discover-collections__cover">
                <Image src={c.cover} mode="aspectFill" className="discover-collections__img" />
                <View className="discover-collections__overlay">
                  <Text className="discover-collections__name">{c.title}</Text>
                  <Text className="discover-collections__desc">{c.desc}</Text>
                  <Text className="discover-collections__count">{c.count}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 热门话题 */}
      <View className="discover-section">
        <Text className="discover-section__title">热门话题</Text>
        <View className="discover-featured">
          {FEATURED_TOPICS.map((t) => (
            <View key={t.label} className="discover-featured__item" onClick={() => goCollection(t.label)}>
              <Text className="discover-featured__icon">{t.icon}</Text>
              <View className="discover-featured__body">
                <Text className="discover-featured__label">{t.label}</Text>
                <Text className="discover-featured__desc">{t.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 按装修阶段 */}
      <View className="discover-section">
        <Text className="discover-section__title">按装修阶段浏览</Text>
        <View className="discover-grid">
          {stages.map((s) => (
            <View key={s.id} className="discover-grid__item" onClick={() => goStage(s)}>
              <Text className="discover-grid__icon">{s.icon}</Text>
              <Text className="discover-grid__name">{s.name}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 按内容分类 */}
      <View className="discover-section">
        <Text className="discover-section__title">按内容分类</Text>
        <View className="discover-grid">
          {categories.map((c) => (
            <View key={c.id} className="discover-grid__item" onClick={() => goCollection(c.name)}>
              <Text className="discover-grid__icon">{c.icon}</Text>
              <Text className="discover-grid__name">{c.name}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
