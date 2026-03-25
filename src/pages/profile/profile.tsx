import React, { useRef } from "react";
import { View, Text } from "@tarojs/components";
import { Avatar, Button } from "@nutui/nutui-react-taro";
import Taro from "@tarojs/taro";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store";
import { logout } from "@/store/userSlice";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
import "./profile.scss";

const ProfilePage: React.FC = () => {
  const dispatch = useDispatch();
  const userState = useSelector((state: RootState) => state.user);
  const pageLayoutRef = useRef<PageLayoutRef>(null);

  const handleLogin = () => {
    Taro.navigateTo({ url: "/pages/login/login" });
  };

  const handleLogout = () => {
    Taro.showModal({
      title: "确认退出",
      content: "确定要退出登录吗？",
      success: (res) => {
        if (res.confirm) {
          dispatch(logout as any)();
          pageLayoutRef.current?.showSucMsg("已退出");
        }
      },
    });
  };

  const navigateTo = (url: string) => {
    if (!userState.isLoggedIn) {
      pageLayoutRef.current?.showErrMsg("请先登录");
      return;
    }
    // 携带 from 参数，标识从个人中心进入
    Taro.navigateTo({ url: `${url}?from=profile` });
  };

  return (
    <PageLayout ref={pageLayoutRef} title="个人中心">
      <View className="profile-container">
        {/* 用户信息卡片 */}
        <View className="user-card">
          <View className="user-info">
            <Avatar
              size="large"
              icon={
                userState.avatar ||
                "https://img12.360buyimg.com/imagetools/jfs/t1/143702/31/16654/116794/5fc6f06dE5a2f0c9d/02c8fcf2bec0b8d9.png"
              }
            />
            <View className="user-details">
              {userState.isLoggedIn ? (
                <>
                  <Text className="username">{userState.username}</Text>
                  <Text className="user-phone">{userState.phone}</Text>
                </>
              ) : (
                <>
                  <Text className="username">未登录</Text>
                  <Text className="user-tip">登录后享受更多服务</Text>
                </>
              )}
            </View>
            <View className="login-wrapper">
              {userState.isLoggedIn ? (
                <Button
                  type="default"
                  size="small"
                  className="login-btn"
                  onClick={handleLogout}
                >
                  退出登录
                </Button>
              ) : (
                <Button
                  type="primary"
                  size="small"
                  className="login-btn"
                  onClick={handleLogin}
                >
                  去登录
                </Button>
              )}
            </View>
          </View>
        </View>

        {/* 我的订单 */}
        <View className="menu-section">
          <View className="menu-card">
            <View
              className="menu-item"
              onClick={() => navigateTo("/pages/purchase-hall/purchase-hall")}
            >
              <Text>我的采购</Text>
              <Text className="arrow">›</Text>
            </View>
            <View
              className="menu-item"
              onClick={() => navigateTo("/pages/supply-hall/supply-hall")}
            >
              <Text>我的供应</Text>
              <Text className="arrow">›</Text>
            </View>
          </View>
        </View>
      </View>
    </PageLayout>
  );
};

export default ProfilePage;
