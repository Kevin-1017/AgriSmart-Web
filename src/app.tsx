import { PropsWithChildren, ReactNode } from "react";
import { Provider } from "react-redux";
import { useLaunch, getCurrentPages, hideTabBar } from "@tarojs/taro";
import { tabList } from "./components/CustomTabbar";
import "./app.scss";
import "@nutui/nutui-react-taro/dist/style.css";
import store from "./store";
import { loadUserFromStorage, login } from "./store/userSlice";

function App({ children }: PropsWithChildren<any>): ReactNode {
  // 判断当前页面是否为 tabBar 页面，只有 tabBar 页面才隐藏 tabBar
  const tabBarPages = tabList.map((tab) => tab.path);
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const currentPagePath = currentPage?.route;
  const isTabBarPage = tabBarPages.includes(currentPagePath || "");

  if (isTabBarPage) {
    hideTabBar();
  }

  useLaunch(() => {
    console.log("App launched.");

    // 应用启动时从 Storage 加载用户信息
    const initStorage = async () => {
      try {
        const user = await loadUserFromStorage();
        if (user) {
          store.dispatch(login(user));
        }
      } catch (error) {
        console.error("初始化存储数据失败:", error);
      }
    };

    initStorage();
  });

  // children 是将要会渲染的页面
  return <Provider store={store}>{children}</Provider>;
}

export default App;
