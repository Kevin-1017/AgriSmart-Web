import { PropsWithChildren, ReactNode } from "react";
import { Provider } from "react-redux";
import { useLaunch, hideTabBar } from "@tarojs/taro";
import "./app.scss";
import "@nutui/nutui-react-taro/dist/style.css";
import store, { loadUserFromStorage, loadOrdersFromStorage, setUser, setOrders } from "./store";

function App({ children }: PropsWithChildren<any>): ReactNode {
  hideTabBar();

  useLaunch(() => {
    console.log("App launched.");

    // 应用启动时从 Storage 加载用户信息和订单数据
    const initStorage = async () => {
      try {
        const user = await loadUserFromStorage();
        if (user) {
          store.dispatch(setUser(user));
        }

        const orders = await loadOrdersFromStorage();
        if (orders.length > 0) {
          store.dispatch(setOrders(orders));
        }
      } catch (error) {
        console.error('初始化存储数据失败:', error);
      }
    };

    initStorage();
  });

  // children 是将要会渲染的页面
  return <Provider store={store}>{children}</Provider>;
}

export default App;
