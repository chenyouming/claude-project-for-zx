import { View, Text } from "@tarojs/components";
import "./index.scss";

interface Tab {
  key: string;
  label: string;
}

interface Props {
  tabs: Tab[];
  active: string;
  onChange: (key: string) => void;
}

export default function CategoryTabs({ tabs, active, onChange }: Props) {
  return (
    <View className="category-tabs">
      {tabs.map((tab) => (
        <Text
          key={tab.key}
          className={`category-tabs__item ${active === tab.key ? "category-tabs__item--active" : ""}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </Text>
      ))}
    </View>
  );
}
