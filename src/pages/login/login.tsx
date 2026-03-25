import React, { useState } from "react";
import { View, Text, Input } from "@tarojs/components";
import { Button } from "@nutui/nutui-react-taro";
import Taro from "@tarojs/taro";
import { useDispatch } from "react-redux";
import { setUser } from "@/store/userSlice";
import "./login.scss";

const LoginPage: React.FC = () => {
  const dispatch = useDispatch();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const validatePhone = (val: string) => {
    return /^1[3-9]\d{9}$/.test(val);
  };

  const handleSubmit = async () => {
    if (!phone) {
      Taro.showToast({ title: "请输入手机号", icon: "none" });
      return;
    }
    if (!validatePhone(phone)) {
      Taro.showToast({ title: "手机号格式不正确", icon: "none" });
      return;
    }
    if (!password) {
      Taro.showToast({ title: "请输入密码", icon: "none" });
      return;
    }
    if (password.length < 6) {
      Taro.showToast({ title: "密码至少 6 位", icon: "none" });
      return;
    }

    // 登录成功，设置用户信息
    const user = {
      phone,
      username: phone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2"),
      avatar: "",
      isLoggedIn: true,
    };

    dispatch(setUser(user));

    Taro.showToast({ title: "登录成功", icon: "success" });

    setTimeout(() => {
      Taro.navigateBack();
    }, 1000);
  };

  return (
    <View className="login-page">
      <View className="login-container">
        <View className="login-header">
          <View className="login-logo">
            <View className="logo-icon">🌾</View>
          </View>
          <Text className="login-title">欢迎登录</Text>
          <Text className="login-subtitle">农产品产销智能决策系统</Text>
        </View>

        <View className="login-form">
          <View className="form-item">
            <Input
              type="number"
              maxlength={11}
              placeholder="请输入手机号"
              value={phone}
              onInput={(e) => setPhone(e.detail.value)}
              className="login-input"
            />
          </View>

          <View className="form-item">
            <Input
              password
              maxlength={20}
              placeholder="请输入密码"
              value={password}
              onInput={(e) => setPassword(e.detail.value)}
              className="login-input"
            />
          </View>
        </View>

        <View className="login-tips">
          <Text>首次使用将自动注册账号</Text>
        </View>

        <Button
          type="primary"
          size="large"
          onClick={handleSubmit}
          className="login-button"
        >
          登录
        </Button>
      </View>
    </View>
  );
};

export default LoginPage;
