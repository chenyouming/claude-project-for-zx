import { View, Text, Image } from "@tarojs/components";
import Taro from "@tarojs/taro";
import type { Post } from "../../types";
import "./index.scss";

interface Props {
  post: Post;
  showCategory?: boolean;
}

export default function FeedCard({ post, showCategory = true }: Props) {
  const goDetail = () => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${post.id}` });
  };

  const mainTag = post.tags[0];
  const tagConfig: Record<string, { icon: string; color: string }> = {
    pitfall: { icon: "🔴", color: "#ffe0e0" },
    saving: { icon: "💡", color: "#e8f4fd" },
    checklist: { icon: "📋", color: "#f0fff0" },
    tips: { icon: "📌", color: "#f5f0ff" },
    material: { icon: "🧱", color: "#fff5f0" },
  };
  const tagInfo = mainTag ? tagConfig[mainTag.slug] || tagConfig.pitfall : tagConfig.pitfall;

  return (
    <View className="feed-card" onClick={goDetail}>
      <View className="feed-card__body">
        <View className="feed-card__meta">
          {mainTag && (
            <Text
              className="feed-card__tag"
              style={{ background: tagInfo.color, color: mainTag.color }}
            >
              {tagInfo.icon} {mainTag.name}
            </Text>
          )}
          {showCategory && post.category && (
            <Text className="feed-card__category">{post.category.name}</Text>
          )}
        </View>
        <Text className="feed-card__title">{post.title}</Text>
        <Text className="feed-card__summary">{post.summary}</Text>
        <View className="feed-card__stats">
          <Text>👁 {formatCount(post.viewCount)}</Text>
          <Text>❤️ {formatCount(post.likeCount)}</Text>
          <Text>💬 {formatCount(post.bookmarkCount)}</Text>
          <Text>{formatTimeAgo(post.publishedAt)}</Text>
        </View>
      </View>
      <View className="feed-card__image">
        {post.coverImageUrl ? (
          <Image src={post.coverImageUrl} mode="aspectFill" className="feed-card__img" />
        ) : (
          <View className="feed-card__placeholder">
            <Text>{post.stage?.icon || "🏠"}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function formatCount(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return String(n);
}

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "今天";
  if (days === 1) return "昨天";
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  return `${Math.floor(days / 30)}月前`;
}
