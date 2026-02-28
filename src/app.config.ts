export default defineAppConfig({
  pages: [
    "pages/index/index",
    "pages/plant-advice/plantAdvice",
    "pages/profile/profile",
  ],
  tabBar: {
    list: [
      {
        pagePath: "pages/index/index",
        text: "首页",
      },
      {
        pagePath: "pages/plant-advice/plantAdvice",
        text: "种植建议",
      },
      {
        pagePath: "pages/profile/profile",
        text: "个人中心",
      },
    ],
  },
  window: {
    backgroundTextStyle: "light",
    navigationBarBackgroundColor: "#fff",
    navigationBarTitleText: "AgriSmart",
    navigationBarTextStyle: "black",
  },
});
