import React from "react";
import { View, Text } from "@tarojs/components";
import { Card, Avatar, Cell, Divider } from "@nutui/nutui-react-taro";
import CustomTabbar from "@/components/CustomTabbar";

const ProfilePage = () => {
  return (
    <View className="profile">
      <View className="container">
        <Card style={{ padding: "20px 16px", backgroundColor: "#f6f7f9" }}>
          <View
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Avatar
              size="x-large"
              icon="https://img12.360buyimg.com/imagetools/jfs/t1/143702/31/16654/116794/5fc6f06dE5a2f0c9d/02c8fcf2bec0b8d9.png"
            />
            <Text
              style={{
                marginTop: "10px",
                fontSize: "16px",
                fontWeight: "bold",
              }}
            >
              张三
            </Text>
            <Text style={{ color: "#888", fontSize: "14px", marginTop: "4px" }}>
              认证农户
            </Text>
          </View>
        </Card>

        <View style={{ padding: "16px" }}>
          <Card title="我的服务">
            <Cell title="我的农场" />
            <Cell title="订单管理" />
            <Cell title="收益统计" />
            <Cell title="消息通知" />
          </Card>

          <Divider style={{ margin: "16px 0" }} />

          <Card title="设置">
            <Cell title="账户设置" />
            <Cell title="隐私设置" />
            <Cell title="帮助与反馈" />
            <Cell title="关于我们" />
          </Card>
        </View>
      </View>
      <CustomTabbar />
    </View>
  );
};

export default ProfilePage;
