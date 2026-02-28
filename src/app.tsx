import { PropsWithChildren, ReactNode } from "react";
import { Provider } from "react-redux";
import { useLaunch, hideTabBar } from "@tarojs/taro";
import "./app.scss";
import "@nutui/nutui-react-taro/dist/style.css";
import store from "./store";

function App({ children }: PropsWithChildren<any>): ReactNode {
  useLaunch(() => {
    console.log("App launched.");
    hideTabBar();
  });

  // children 是将要会渲染的页面
  return (
    <Provider store={store}>
      {children}
    </Provider>
  );
}

export default App;