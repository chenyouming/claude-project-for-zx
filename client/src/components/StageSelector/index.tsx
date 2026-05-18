import { View, Text, ScrollView } from "@tarojs/components";
import type { Stage } from "../../types";
import "./index.scss";

interface Props {
  stages: Stage[];
  activeId: string | null;
  onChange: (stageId: string | null) => void;
}

export default function StageSelector({ stages, activeId, onChange }: Props) {
  return (
    <View className="stage-selector">
      <Text className="stage-selector__label">📍 选择装修阶段，看最相关的避坑内容</Text>
      <ScrollView className="stage-selector__list scroll-hide" scrollX>
        <Text
          className={`stage-selector__item ${activeId === null ? "stage-selector__item--active" : ""}`}
          onClick={() => onChange(null)}
        >
          全部
        </Text>
        {stages.map((s) => (
          <Text
            key={s.id}
            className={`stage-selector__item ${activeId === s.id ? "stage-selector__item--active" : ""}`}
            onClick={() => onChange(s.id)}
          >
            {s.icon} {s.name}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
}
