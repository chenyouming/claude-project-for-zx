import { View, Text } from "@tarojs/components";
import Taro, { useRouter } from "@tarojs/taro";
import "./index.scss";

interface TabItem {
  pagePath: string;
  text: string;
  icon: "home" | "discover" | "profile";
}

const TABS: TabItem[] = [
  { pagePath: "/pages/index/index", text: "首页", icon: "home" },
  { pagePath: "/pages/discover/index", text: "发现", icon: "discover" },
  { pagePath: "/pages/profile/index", text: "我的", icon: "profile" },
];

function HomeIcon({ active }: { active: boolean }) {
  const color = active ? "#FE2C55" : "#94A3B8";
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function DiscoverIcon({ active }: { active: boolean }) {
  const color = active ? "#FE2C55" : "#94A3B8";
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  );
}

function ProfileIcon({ active }: { active: boolean }) {
  const color = active ? "#FE2C55" : "#94A3B8";
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

const ICON_MAP = {
  home: HomeIcon,
  discover: DiscoverIcon,
  profile: ProfileIcon,
};

export default function TabBar() {
  const router = useRouter();
  const currentPath = "/" + router.path;

  const switchTab = (pagePath: string) => {
    Taro.redirectTo({ url: pagePath });
  };

  return (
    <View className="custom-tabbar">
      {TABS.map((tab) => {
        const active = currentPath === tab.pagePath;
        const Icon = ICON_MAP[tab.icon];
        return (
          <View
            key={tab.pagePath}
            className={`custom-tabbar__item ${active ? "custom-tabbar__item--active" : ""}`}
            onClick={() => switchTab(tab.pagePath)}
          >
            <Icon active={active} />
            <Text className={`custom-tabbar__label ${active ? "custom-tabbar__label--active" : ""}`}>
              {tab.text}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
