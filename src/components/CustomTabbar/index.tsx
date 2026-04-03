import React, { useEffect } from "react";
import { Tabbar } from "@nutui/nutui-react-taro";
import { CoverView } from "@tarojs/components";
import { Home, User, Cart, Location } from "@nutui/icons-react-taro";
import Taro, { useRouter } from "@tarojs/taro";
import { useSelector, useDispatch } from "react-redux";
import { setActiveTab } from "../../store/tabSlice";
import { RootState } from "../../store";
import "./index.scss";

export const tabList = [
  { path: "pages/index/index", name: "首页", icon: <Home /> },
  {
    path: "pages/supply-hall/supply-hall",
    name: "供应大厅",
    icon: <Location />,
  },
  {
    path: "pages/purchase-hall/purchase-hall",
    name: "采购大厅",
    icon: <Cart />,
  },
  { path: "pages/profile/profile", name: "个人中心", icon: <User /> },
];

const CustomTabbar: React.FC = () => {
  const dispatch = useDispatch();
  const { activeTab } = useSelector((state: RootState) => state.tab);
  const router = useRouter();

  // 监听路由变化，自动更新tabbar高亮状态
  useEffect(() => {
    // 获取当前页面路径，例如："pages/index/index"
    const currentPath = router.path?.replace(/^\//, "");

    // 查找对应的tab索引
    const tabIndex = tabList.findIndex((tab) => tab.path === currentPath);

    if (tabIndex !== -1 && tabIndex !== activeTab) {
      // 更新Redux中的activeTab状态
      dispatch(setActiveTab(tabIndex));
    }
  }, [router.path]);

  const handleChange = (value: number) => {
    const targetPath = tabList[value].path;

    // 更新Redux中的activeTab状态
    dispatch(setActiveTab(value));

    // switchTab 的 url 通常需要以 "/" 开头
    Taro.switchTab({
      url: `/${targetPath}`,
      fail: (err) => {
        console.error("切换失败:", err);
      },
    });
  };

  return (
    <CoverView className="custom-tabbar">
      <Tabbar value={activeTab} onSwitch={handleChange} safeArea={true} fixed>
        {tabList.map((item, index) => (
          <Tabbar.Item
            key={item.path}
            title={item.name}
            icon={item.icon}
          ></Tabbar.Item>
        ))}
      </Tabbar>
    </CoverView>
  );
};

export default CustomTabbar;
