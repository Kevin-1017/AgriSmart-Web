import React from "react";
import { View, Text } from "@tarojs/components";
import { useLoad } from "@tarojs/taro";
import { Card, Cell, Rate, Tag, Divider } from "@nutui/nutui-react-taro";
import "./plantAdvice.scss";
import CustomTabbar from "@/components/CustomTabbar";

const PlantAdvicePage = () => {
  useLoad(() => {
    console.log("Page loaded.");
  });

  return (
    <View className="plant-advice">
      <View style={{ padding: "16px" }}>
        <Text
          style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "16px" }}
        >
          种植建议
        </Text>

        <View style={{ marginTop: "16px" }}>
          <Text
            style={{
              fontSize: "16px",
              fontWeight: "bold",
              marginBottom: "10px",
            }}
          >
            专家建议评分
          </Text>
          <Card title="土壤湿度控制">
            <Text style={{ marginTop: "8px" }}>
              保持土壤湿润但不过湿，避免根部腐烂
            </Text>
          </Card>

          <Divider style={{ margin: "16px 0" }} />

          <Card title="病虫害防治">
            <Text style={{ marginTop: "8px" }}>
              定期检查叶片，发现病虫害及时处理
            </Text>
          </Card>
        </View>
      </View>
      <CustomTabbar />
    </View>
  );
};

export default PlantAdvicePage;
