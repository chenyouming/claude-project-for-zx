import { useEffect } from "react";
import { View, Text, ScrollView } from "@tarojs/components";
import type { Stage } from "../../types";
import "./index.scss";

interface Props {
  stages: Stage[];
  activeId: string | null;
  onChange: (stageId: string | null) => void;
}

export default function StageSelector({ stages, activeId, onChange }: Props) {
  useEffect(() => {
    if (typeof document === "undefined") return;

    const timer = setTimeout(() => {
      const targetId = activeId ? `stage-item-${activeId}` : "stage-item-all";
      const el = document.getElementById(targetId);
      if (!el) return;

      const container = el.closest(".stage-selector__scroll") as HTMLElement;
      if (!container) return;

      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const elCenter = elRect.left + elRect.width / 2 - containerRect.left;
      const targetScroll = container.scrollLeft + elCenter - containerRect.width / 2;

      container.scrollTo({ left: Math.max(0, targetScroll), behavior: "smooth" });
    }, 50);

    return () => clearTimeout(timer);
  }, [activeId]);

  return (
    <View className="stage-selector">
      <ScrollView className="stage-selector__scroll" scrollX showsHorizontalScrollIndicator={false}>
        <View className="stage-selector__list">
          <Text
            id="stage-item-all"
            className={`stage-selector__item ${activeId === null ? "stage-selector__item--active" : ""}`}
            onClick={() => onChange(null)}
          >
            全部
          </Text>
          {stages.map((s) => (
            <Text
              key={s.id}
              id={`stage-item-${s.id}`}
              className={`stage-selector__item ${activeId === s.id ? "stage-selector__item--active" : ""}`}
              onClick={() => onChange(s.id)}
            >
              {s.icon} {s.name}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
