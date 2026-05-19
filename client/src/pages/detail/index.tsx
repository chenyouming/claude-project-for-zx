import { useEffect, useState } from "react";
import { View, Text, Image } from "@tarojs/components";
import Taro, { useRouter } from "@tarojs/taro";
import { fetchPost } from "../../services/posts";
import { useBookmarkStore } from "../../stores/bookmarkStore";
import { useUserStore } from "../../stores/userStore";
import { useHistoryStore } from "../../stores/historyStore";
import type { Post } from "../../types";
import "./index.scss";

export default function DetailPage() {
  const router = useRouter();
  const { id } = router.params;
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const user = useUserStore((s) => s.user);
  const { add, remove, isBookmarked } = useBookmarkStore();
  const addHistory = useHistoryStore((s) => s.add);

  useEffect(() => {
    if (!id) return;
    fetchPost(id).then((p) => {
      setPost(p);
      setLoading(false);
      addHistory(p);
    });
  }, [id]);

  const handleBookmark = () => {
    if (!user) {
      Taro.navigateTo({ url: "/pages/login/index" });
      return;
    }
    if (!post) return;
    if (isBookmarked(post.id)) {
      remove(post.id);
    } else {
      add(post.id);
    }
  };

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    if (post) {
      setLikeCount(post.likeCount);
    }
  }, [post]);

  const goBack = () => Taro.navigateBack();

  const handleLike = () => {
    if (!user) {
      Taro.navigateTo({ url: "/pages/login/index" });
      return;
    }
    if (liked) {
      setLiked(false);
      setLikeCount((c) => c - 1);
    } else {
      setLiked(true);
      setLikeCount((c) => c + 1);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: post?.title, url: window.location.href }).catch(() => {});
    } else {
      Taro.setClipboardData({ data: window.location.href }).then(() => {
        Taro.showToast({ title: "链接已复制，去分享给朋友吧", icon: "none" });
      });
    }
  };

  if (loading) return <View className="page-container"><View className="detail-loading">加载中...</View></View>;
  if (!post) return <View className="page-container"><View className="detail-loading">内容不存在</View></View>;

  const mainTag = post.tags[0];
  const bookmarked = isBookmarked(post.id);

  return (
    <View className="page-container">
      {/* Header */}
      <View className="detail-header">
        <View className="detail-header__back" onClick={goBack}>
          <Text className="detail-header__back-icon">&#8249;</Text>
        </View>
        <Text className="detail-header__title">避坑详情</Text>
        <View className="detail-header__spacer" />
      </View>

      {/* Cover */}
      <View className="detail-cover">
        {post.coverImageUrl ? (
          <Image src={post.coverImageUrl} mode="aspectFill" className="detail-cover__img" />
        ) : (
          <View className="detail-cover__placeholder"><Text>{post.stage?.icon || "🏠"}</Text></View>
        )}
      </View>

      {/* Content */}
      <View className="detail-body">
        {/* Tags */}
        <View className="detail-tags">
          {mainTag && (
            <Text className="detail-tags__item" style={{ background: `${mainTag.color}20`, color: mainTag.color }}>
              {mainTag.name}
            </Text>
          )}
          <Text className="detail-tags__item detail-tags__item--cat">{post.category.name}</Text>
        </View>

        {/* Title */}
        <Text className="detail-title">{post.title}</Text>

        {/* Meta */}
        <View className="detail-meta">
          <Text>{post.viewCount} 次阅读</Text>
          <Text>·</Text>
          <Text>{formatTimeAgo(post.publishedAt)}</Text>
        </View>

        {/* Body */}
        <View className="detail-content">
          {post.body && formatBody(post.body).map((html, i) => (
            <View key={i} dangerouslySetInnerHTML={{ __html: html }} />
          ))}
        </View>
      </View>

      {/* Bottom Bar */}
      <View className="detail-bar">
        <View className={`detail-bar__item ${liked ? "detail-bar__item--active" : ""}`} onClick={handleLike}>
          <Text className="detail-bar__icon">{liked ? "♥" : "♡"}</Text>
          <Text className="detail-bar__text">{likeCount}</Text>
        </View>
        <View className={`detail-bar__item ${bookmarked ? "detail-bar__item--active" : ""}`} onClick={handleBookmark}>
          <Text className="detail-bar__icon">{bookmarked ? "★" : "☆"}</Text>
          <Text className="detail-bar__text">{bookmarked ? "已收藏" : "收藏"}</Text>
        </View>
        <View className="detail-bar__item" onClick={handleShare}>
          <Text className="detail-bar__icon">↗</Text>
          <Text className="detail-bar__text">分享</Text>
        </View>
      </View>
    </View>
  );
}

function formatBody(body: string): string[] {
  return body
    .split("\n\n")
    .filter(Boolean)
    .map((p) => {
      if (p.startsWith("**") && p.includes("**")) {
        const clean = p.replace(/\*\*/g, "");
        return `<p style="font-size:17px;font-weight:700;margin:18px 0 10px;color:#1A1A1A;">${clean}</p>`;
      }
      return `<p style="font-size:15px;color:#333;line-height:1.85;margin-bottom:14px;">${p.replace(/\*\*(.*?)\*\*/g, "<strong style='color:#1A1A1A;'>$1</strong>")}</p>`;
    });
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
