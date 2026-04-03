import React from "react";
import { View, Text } from "@tarojs/components";
import { Button, Form, FormItem, Input } from "@nutui/nutui-react-taro";
import Taro from "@tarojs/taro";
import { useDispatch } from "react-redux";
import { login as setLogin } from "@/store/userSlice";
import { login } from "@/services/api/login";
import "./login.scss";

const LoginPage: React.FC = () => {
  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const validatePhone = (_rule: any, value: string) => {
    if (!value) return false;
    return /^1[3-9]\d{9}$/.test(value);
  };

  const validatePassword = (_rule: any, value: string) => {
    if (!value) return false;
    return value.length >= 6;
  };

  const rules = {
    phone: [
      { required: true, message: "请输入手机号" },
      { validator: validatePhone, message: "手机号格式不正确" },
    ],
    password: [
      { required: true, message: "请输入密码" },
      { validator: validatePassword, message: "密码至少 6 位" },
    ],
  };

  const handleLogin = async (values: any) => {
    try {
      const res = await login(values);
      // 保存用户信息到 RTK（会自动同步到 storage）
      dispatch(
        setLogin({
          phone: res.phone,
          username: res.username,
          isLoggedIn: true,
        }),
      );
      Taro.showToast({ title: "登录成功", icon: "success" });
      setTimeout(() => {
        Taro.navigateBack();
      }, 1000);
    } catch (error) {
      Taro.showToast({ title: "登录失败", icon: "error" });
    }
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

        <Form form={form} onFinish={handleLogin}>
          <FormItem name="phone" rules={rules.phone}>
            <Input placeholder="请输入手机号" type="number" maxLength={11} />
          </FormItem>

          <FormItem name="password" rules={rules.password}>
            <Input placeholder="请输入密码" type="password" maxLength={20} />
          </FormItem>

          <View className="login-tips">
            <Text>首次使用将自动注册账号</Text>
          </View>

          <Button
            type="primary"
            size="large"
            nativeType="submit"
            className="login-button"
          >
            登录
          </Button>
        </Form>
      </View>
    </View>
  );
};

export default LoginPage;
