export default defineAppConfig({
  pages: [
    "pages/index/index",
    "pages/discover/index",
    "pages/detail/index",
    "pages/profile/index",
    "pages/bookmarks/index",
    "pages/login/index",
  ],
  window: {
    backgroundTextStyle: "light",
    navigationBarBackgroundColor: "#fff",
    navigationBarTitleText: "装修避坑指南",
    navigationBarTextStyle: "black",
  },
  tabBar: {
    color: "#999",
    selectedColor: "#FE2C55",
    backgroundColor: "#FFFFFF",
    borderStyle: "white",
    list: [
      { pagePath: "pages/index/index", text: "\u{1F3E0} 首页" },
      { pagePath: "pages/discover/index", text: "\u{1F50D} 发现" },
      { pagePath: "pages/profile/index", text: "\u{1F464} 我的" },
    ],
  },
});
