export default defineAppConfig({
  pages: [
    "pages/index/index",
    "pages/supply-hall/supply-hall",
    "pages/purchase-hall/purchase-hall",
    "pages/profile/profile",
    "pages/login/login",
    "pages/publish/publish",
    "pages/my-order/my-order",
    "pages/price-trend/price-trend",
  ],
  tabBar: {
    list: [
      {
        pagePath: "pages/index/index",
        text: "首页",
      },
      {
        pagePath: "pages/supply-hall/supply-hall",
        text: "供应大厅",
      },
      {
        pagePath: "pages/purchase-hall/purchase-hall",
        text: "采购大厅",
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
  // 位置权限配置（微信小程序 7.0+ 要求）
  permission: {
    "scope.userLocation": {
      desc: "获取您的位置信息以提供本地农业气象预警服务",
    },
  },
  requiredPrivateInfos: ["getLocation", "chooseLocation"],
});
