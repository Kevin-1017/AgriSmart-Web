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
        text: "",
      },
      {
        pagePath: "pages/plant-advice/plantAdvice",
        text: "",
      },
      {
        pagePath: "pages/profile/profile",
        text: "",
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
