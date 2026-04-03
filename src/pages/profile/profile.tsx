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
          dispatch(logout());
          pageLayoutRef.current?.showSucMsg("已退出");
        }
      },
    });
  };

  const navigateToMyOrder = (type: "supply" | "purchase") => {
    if (!userState.isLoggedIn) {
      pageLayoutRef.current?.showErrMsg("请先登录");
      return;
    }
    // 跳转到我的订单页面（非 tabBar 页面）
    Taro.navigateTo({ url: `/pages/my-order/my-order?type=${type}` });
  };

  return (
    <PageLayout ref={pageLayoutRef} title="个人中心">
      <View className="profile-container">
        {/* 用户信息卡片 */}
        <View className="user-card">
          <View className="user-info">
            <Avatar size="large" />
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
              onClick={() => navigateToMyOrder("purchase")}
            >
              <Text>我的采购</Text>
              <Text className="arrow">›</Text>
            </View>
            <View
              className="menu-item"
              onClick={() => navigateToMyOrder("supply")}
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
