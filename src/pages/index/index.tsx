import React from "react";
import { View, Text } from "@tarojs/components";
import CustomTabbar from "@/components/CustomTabbar";
const HomePage = () => {
  return (
    <View className="index-page">
      <View className="container" style={{ padding: "16px" }}>
        <View style={{ marginTop: "20px" }}>
          <Text
            style={{
              fontSize: "18px",
              fontWeight: "bold",
              marginBottom: "10px",
            }}
          >
            最新资讯
          </Text>
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: "8px",
              padding: "16px",
            }}
          >
            <Text>近期蔬菜价格上涨明显，建议合理安排种植计划</Text>
          </View>
        </View>
      </View>
      <CustomTabbar />
    </View>
  );
};

export default HomePage;
