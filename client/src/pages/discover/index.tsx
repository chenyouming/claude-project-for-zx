import { useEffect, useState, useRef, useCallback } from "react";
import { View, Text, Image, Input } from "@tarojs/components";
import Taro, { useDidShow } from "@tarojs/taro";
import { useFeedStore } from "../../stores/feedStore";
import { fetchStages, fetchCategories } from "../../services/categories";
import { fetchPosts } from "../../services/posts";
import type { Stage, Category, Post } from "../../types";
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
  { title: "新手装修全流程", desc: "从开工到入住，一步一步带你走", cover: "https://picsum.photos/seed/collection1/400/240", count: "6篇文章" },
  { title: "装修省钱秘籍", desc: "预算有限也能装出理想的家", cover: "https://picsum.photos/seed/collection2/400/240", count: "4篇文章" },
];

export default function DiscoverPage() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const setPendingStage = useFeedStore((s) => s.setPendingStage);

  // 搜索相关状态
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchResults, setSearchResults] = useState<Post[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchStages().then(({ stages: s }) => setStages(s));
    fetchCategories().then(({ categories: c }) => setCategories(c));
  }, []);

  // 清理防抖定时器
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // 每次页面显示时重置搜索状态
  useDidShow(() => {
    setSearchKeyword("");
    setSearchResults([]);
    setIsSearching(false);
    setSearchLoading(false);
  });

  const handleSearchInput = useCallback((value: string) => {
    setSearchKeyword(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!value.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      setSearchLoading(false);
      return;
    }

    setIsSearching(true);
    setSearchLoading(true);

    debounceRef.current = setTimeout(async () => {
      try {
        const data = await fetchPosts({ search: value.trim(), page: 1 });
        setSearchResults(data.posts || []);
      } catch (err) {
        console.error("搜索失败", err);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 300);
  }, []);

  const handleCancelSearch = () => {
    setSearchKeyword("");
    setSearchResults([]);
    setIsSearching(false);
    setSearchLoading(false);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  };

  const goStage = (stage: Stage) => {
    setPendingStage(stage.id);
    Taro.navigateTo({ url: "/pages/index/index" });
  };

  const goCollection = (keyword: string) => {
    setSearchKeyword(keyword);
    handleSearchInput(keyword);
  };

  const goDetail = (post: Post) => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${post.id}` });
  };

  return (
    <View className="page-container discover-page">
      {/* 搜索栏 */}
      <View className="discover-search">
        <View className="discover-search__bar">
          <Text className="discover-search__icon">🔍</Text>
          <Input
            className="discover-search__input"
            placeholder="搜索装修攻略、材料、案例..."
            value={searchKeyword}
            onInput={(e) => handleSearchInput(e.detail.value)}
            confirmType="search"
          />
          {searchKeyword && (
            <Text className="discover-search__clear" onClick={handleCancelSearch}>
              ✕
            </Text>
          )}
        </View>
        {isSearching && (
          <Text className="discover-search__cancel" onClick={handleCancelSearch}>
            取消
          </Text>
        )}
      </View>

      {/* 搜索结果 */}
      {isSearching && (
        <View className="discover-search-results">
          {searchLoading && (
            <View className="discover-search-results__loading">
              <Text>搜索中...</Text>
            </View>
          )}

          {!searchLoading && searchResults.length > 0 && (
            <View className="discover-search-results__list">
              {searchResults.map((post) => (
                <View
                  key={post.id}
                  className="discover-search-results__item"
                  onClick={() => goDetail(post)}
                >
                  {post.coverImageUrl && (
                    <Image
                      src={post.coverImageUrl}
                      mode="aspectFill"
                      className="discover-search-results__thumb"
                    />
                  )}
                  <View className="discover-search-results__body">
                    <Text className="discover-search-results__title">{post.title}</Text>
                    <View className="discover-search-results__meta">
                      {post.category && (
                        <Text className="discover-search-results__category">
                          {post.category.icon} {post.category.name}
                        </Text>
                      )}
                    </View>
                    {post.summary && (
                      <Text className="discover-search-results__summary">{post.summary}</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}

          {!searchLoading && searchResults.length === 0 && (
            <View className="discover-search-results__empty">
              <Text className="discover-search-results__empty-icon">🔍</Text>
              <Text className="discover-search-results__empty-text">
                未找到「{searchKeyword}」相关的内容
              </Text>
              <Text className="discover-search-results__empty-hint">换个关键词试试吧</Text>
            </View>
          )}
        </View>
      )}

      {/* 原有内容（非搜索状态显示） */}
      {!isSearching && (
        <>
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
        </>
      )}
    </View>
  );
}
