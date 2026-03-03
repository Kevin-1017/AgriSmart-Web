import React, { useState, useEffect } from "react";
import { View, Text } from "@tarojs/components";
import {
  Swiper,
  SwiperItem,
  Card,
  Tabs,
  TabPane,
  Button,
} from "@nutui/nutui-react-taro";
import Taro from "@tarojs/taro";
import Echarts from "@/components/Echarts";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import CustomTabbar from "@/components/CustomTabbar";
import "./index.scss";

// 模拟风险预警数据
const riskData = [
  {
    id: 1,
    icon: "warn",
    title: "高温预警",
    content: "预计未来三天温度将持续超过35℃，请注意作物防晒保湿。",
    time: "2026-02-28 10:30",
  },
  {
    id: 2,
    icon: "notice",
    title: "病虫害预警",
    content: "近期监测到蚜虫活动频繁，请注意田间防治。",
    time: "2026-02-28 09:15",
  },
  {
    id: 3,
    icon: "tips",
    title: "干旱预警",
    content: "未来一周降水偏少，建议提前做好灌溉准备。",
    time: "2026-02-27 16:45",
  },
];

// 模拟农产品价格数据
const productTypes = [
  { id: "vegetables", name: "蔬菜" },
  { id: "fruits", name: "水果" },
  { id: "grains", name: "粮食" },
];

const priceData = {
  vegetables: {
    sevenDays: {
      dates: ["2月22", "2月23", "2月24", "2月25", "2月26", "2月27", "2月28"],
      avgPrices: [3.2, 3.5, 3.1, 3.6, 3.4, 3.3, 3.7],
      minPrices: [2.8, 3.0, 2.7, 3.1, 2.9, 2.8, 3.2],
      maxPrices: [3.8, 4.0, 3.6, 4.1, 3.9, 3.8, 4.2],
    },
    thirtyDays: {
      dates: Array.from({ length: 30 }, (_, i) => `${i + 1}日`),
      avgPrices: Array.from({ length: 30 }, () => Math.random() * 2 + 2.5),
      minPrices: Array.from({ length: 30 }, () => Math.random() * 1.5 + 2.0),
      maxPrices: Array.from({ length: 30 }, () => Math.random() * 2.5 + 3.0),
    },
  },
  fruits: {
    sevenDays: {
      dates: ["2月22", "2月23", "2月24", "2月25", "2月26", "2月27", "2月28"],
      avgPrices: [5.2, 5.5, 5.1, 5.6, 5.4, 5.3, 5.7],
      minPrices: [4.8, 5.0, 4.7, 5.1, 4.9, 4.8, 5.2],
      maxPrices: [5.8, 6.0, 5.6, 6.1, 5.9, 5.8, 6.2],
    },
    thirtyDays: {
      dates: Array.from({ length: 30 }, (_, i) => `${i + 1}日`),
      avgPrices: Array.from({ length: 30 }, () => Math.random() * 2 + 4.5),
      minPrices: Array.from({ length: 30 }, () => Math.random() * 1.5 + 4.0),
      maxPrices: Array.from({ length: 30 }, () => Math.random() * 2.5 + 5.0),
    },
  },
  grains: {
    sevenDays: {
      dates: ["2月22", "2月23", "2月24", "2月25", "2月26", "2月27", "2月28"],
      avgPrices: [2.2, 2.5, 2.1, 2.6, 2.4, 2.3, 2.7],
      minPrices: [1.8, 2.0, 1.7, 2.1, 1.9, 1.8, 2.2],
      maxPrices: [2.8, 3.0, 2.6, 3.1, 2.9, 2.8, 3.2],
    },
    thirtyDays: {
      dates: Array.from({ length: 30 }, (_, i) => `${i + 1}日`),
      avgPrices: Array.from({ length: 30 }, () => Math.random() * 1 + 2.0),
      minPrices: Array.from({ length: 30 }, () => Math.random() * 0.8 + 1.5),
      maxPrices: Array.from({ length: 30 }, () => Math.random() * 1.2 + 2.5),
    },
  },
};

const HomePage = () => {
  const { activeTab } = useSelector((state: RootState) => state.tab);
  const [currentProduct, setCurrentProduct] = useState<string | number>(
    "vegetables",
  );
  const [timeRange, setTimeRange] = useState<"sevenDays" | "thirtyDays">(
    "sevenDays",
  );

  // 获取当前产品的价格数据
  const currentData = priceData[currentProduct][timeRange];

  // 获取最新的价格数据用于顶部统计显示
  const latestAvgPrice =
    currentData.avgPrices[currentData.avgPrices.length - 1];
  const latestMinPrice =
    currentData.minPrices[currentData.minPrices.length - 1];
  const latestMaxPrice =
    currentData.maxPrices[currentData.maxPrices.length - 1];

  // 构建图表配置 - 只保留一条线（每日价格线）
  const chartOption = {
    tooltip: {
      trigger: "axis",
      formatter: (params: any[]) => {
        let result = params[0].axisValue + "<br/>";
        params.forEach((param) => {
          result +=
            param.marker +
            " " +
            param.seriesName +
            ": " +
            param.value.toFixed(2) +
            " 元/斤<br/>";
        });
        return result;
      },
    },
    grid: {
      left: "8%",    // 进一步增加左边距，给y轴标签更多空间
      right: "6%",   // 增加右边距
      bottom: "8%",
      top: "8%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: currentData.dates,
      axisLabel: {
        fontSize: 10,
      },
      axisTick: {
        show: false, // 隐藏x轴刻度线
      },
    },
    yAxis: {
      type: "value",
      position: 'left', // 确保y轴在左侧
      offset: 5,        // 增加偏移量，使y轴标签离y轴线更远
      axisLabel: {
        formatter: "{value} 元/斤",
        fontSize: 10,
        margin: 20,  // 增加y轴标签的边距
      },
      axisTick: {
        show: false, // 隐藏y轴刻度线
      },
      splitLine: {
        show: true, // 显示水平分割线
        lineStyle: {
          type: "dashed",
          opacity: 0.3
        }
      }
    },
    series: [
      {
        name: "每日价格",
        type: "line",
        data: currentData.avgPrices, // 使用平均价格作为每日价格线
        smooth: true,
        itemStyle: {
          color: "#1989fa",
        },
        lineStyle: {
          color: "#1989fa",
        },
        emphasis: {
          disabled: true,
        },
        symbolSize: 1, // 减小标记点大小
      },
    ],
  };
  const [navHeight, setNavHeight] = useState(0);
  const [statusBarHeight, setStatusBarHeight] = useState(0);

  useEffect(() => {
    // 获取胶囊按钮信息以计算导航栏高度（适配不同手机）
    const capsule = Taro.getMenuButtonBoundingClientRect();
    const windowInfo = Taro.getSystemInfoSync();
    const statusBarH = windowInfo.statusBarHeight ?? 0;
    if (capsule) {
      // 计算逻辑：状态栏 + 胶囊上下间距 + 胶囊高度
      const navH = statusBarH + (capsule.top - statusBarH) * 2 + capsule.height;
      setStatusBarHeight(statusBarH);
      setNavHeight(navH);
    }
  }, []);
  return (
    <>
      <View
        className="index-page"
        style={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          paddingTop: `${navHeight}px`,
          paddingBottom: "60px",
        }}
      >
        <View
          className="custom-navbar"
          style={{
            height: `${navHeight}px`,
            paddingTop: `${statusBarHeight}px`,
          }}
        >
          <View className="navbar-content">
            <Text className="my-big-title">行情大厅</Text>
          </View>
        </View>

        {/* 风险预警展示区 (占页面25%) */}
        <View
          style={{
            height: "25%",
            backgroundColor: "#fff",
            padding: "16px",
            borderBottom: "1px solid #f5f5f5",
          }}
        >
          <Text
            style={{
              fontSize: "16px",
              fontWeight: "bold",
              marginBottom: "12px",
              display: "block",
            }}
          >
            风险预警
          </Text>

          <Swiper
            direction="vertical"
            height={150}
            loop
            style={{ height: "calc(100% - 30px)" }}
          >
            {riskData.map((item) => (
              <SwiperItem key={item.id}>
                <Card
                  title={`⚠️${item.title}`}
                  extra={
                    <Text style={{ fontSize: "12px", color: "#999" }}>
                      {item.time}
                    </Text>
                  }
                  description={
                    <Text style={{ color: "#666", fontSize: "14px" }}>
                      {item.content}
                    </Text>
                  }
                  style={{ height: "100%" }}
                ></Card>
              </SwiperItem>
            ))}
          </Swiper>
        </View>

        {/* 价格走势图区域 (占页面75%) */}
        <View
          style={{
            flex: 1,
            backgroundColor: "#fff",
            padding: "16px",
            paddingTop: "8px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <View style={{ marginBottom: "16px" }}>
            <Tabs
              value={currentProduct}
              duration={0}
              onChange={(val) => {
                setCurrentProduct(val as string);
              }}
            >
              {productTypes.map((product) => (
                <Tabs.TabPane title={product.name} value={product.id}>
                  {/* 顶部数据显示框 */}
                  <View
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      padding: "12px",
                      backgroundColor: "#f5f5f5",
                      borderRadius: "8px",
                      marginBottom: "16px",
                    }}
                  >
                    <View
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px",
                      }}
                    >
                      <View style={{ textAlign: "center", flex: 1 }}>
                        <Text
                          style={{
                            fontSize: "12px",
                            color: "#666",
                            marginBottom: "4px",
                          }}
                        >
                          七日均价
                        </Text>
                        <Text
                          style={{
                            fontSize: "18px",
                            fontWeight: "bold",
                            color: "#333",
                          }}
                        >
                          {latestAvgPrice.toFixed(2)}
                        </Text>
                      </View>
                      <View style={{ textAlign: "center", flex: 1 }}>
                        <Text
                          style={{
                            fontSize: "12px",
                            color: "#666",
                            marginBottom: "4px",
                          }}
                        >
                          七日最低价
                        </Text>
                        <Text
                          style={{
                            fontSize: "18px",
                            fontWeight: "bold",
                            color: "#333",
                          }}
                        >
                          {latestMinPrice.toFixed(2)}
                        </Text>
                      </View>
                      <View style={{ textAlign: "center", flex: 1 }}>
                        <Text
                          style={{
                            fontSize: "12px",
                            color: "#666",
                            marginBottom: "4px",
                          }}
                        >
                          七日最高价
                        </Text>
                        <Text
                          style={{
                            fontSize: "18px",
                            fontWeight: "bold",
                            color: "#333",
                          }}
                        >
                          {latestMaxPrice.toFixed(2)}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        fontSize: "12px",
                        color: "#999",
                      }}
                    >
                      <Text>更新时间: 2026-02-28 11:59</Text>
                      <Text style={{ marginLeft: "16px" }}>单位: 元/斤</Text>
                    </View>
                  </View>

                  <View
                    style={{
                      height: "280px",
                      width: "100%",
                    }}
                  >
                    <Echarts style={{ height: "240px" }} option={chartOption} />
                    <View
                      style={{
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      <Button
                        type={timeRange === "sevenDays" ? "primary" : "default"}
                        size="small"
                        onClick={() => setTimeRange("sevenDays")}
                        style={{ marginRight: "8px" }}
                      >
                        7天
                      </Button>
                      <Button
                        type={
                          timeRange === "thirtyDays" ? "primary" : "default"
                        }
                        size="small"
                        onClick={() => setTimeRange("thirtyDays")}
                      >
                        30天
                      </Button>
                    </View>
                  </View>
                </Tabs.TabPane>
              ))}
            </Tabs>
          </View>
        </View>
      </View>
      <CustomTabbar />
    </>
  );
};

export default HomePage;
