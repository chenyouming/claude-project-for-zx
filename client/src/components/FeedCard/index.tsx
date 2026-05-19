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

  return (
    <View className="feed-card" onClick={goDetail}>
      <View className="feed-card__body">
        <View className="feed-card__meta">
          {mainTag && (
            <Text
              className="feed-card__tag"
              style={{ background: mainTag.color + "18", color: mainTag.color }}
            >
              {mainTag.name}
            </Text>
          )}
          {showCategory && post.category && (
            <Text className="feed-card__category">{post.category.name}</Text>
          )}
        </View>
        <Text className="feed-card__title">{post.title}</Text>
        <Text className="feed-card__summary">{post.summary}</Text>
        <View className="feed-card__stats">
          <Text>{formatCount(post.viewCount)} 阅读</Text>
          <Text>{formatCount(post.likeCount)} 赞</Text>
          <Text>{formatTimeAgo(post.publishedAt)}</Text>
        </View>
      </View>
      <View className="feed-card__image">
        {post.coverImageUrl ? (
          <Image src={post.coverImageUrl} mode="aspectFill" className="feed-card__img" />
        ) : (
          <View className="feed-card__placeholder" />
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
