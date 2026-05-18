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
    selectedColor: "#ff6b6b",
    backgroundColor: "#fff",
    borderStyle: "white",
    list: [
      { pagePath: "pages/index/index", text: "首页" },
      { pagePath: "pages/discover/index", text: "发现" },
      { pagePath: "pages/profile/index", text: "我的" },
    ],
  },
});
