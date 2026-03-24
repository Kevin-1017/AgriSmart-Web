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
  // 位置权限配置（微信小程序 7.0+ 要求）
  permission: {
    "scope.userLocation": {
      desc: "获取您的位置信息以提供本地农业气象预警服务",
    },
  },
  requiredPrivateInfos: ["getLocation", "chooseLocation"],
});
