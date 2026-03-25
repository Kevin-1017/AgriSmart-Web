import React, { useRef, useState, useEffect } from "react";
import { View, Text } from "@tarojs/components";
import {
  Swiper,
  SwiperItem,
  Card,
  Tabs,
  Button,
} from "@nutui/nutui-react-taro";
import { Reload } from "@nutui/icons-react-taro";
import Taro from "@tarojs/taro";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import { getRiskWarning, type RiskWarning } from "@/services/api";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
import * as echarts from "../../components/ec-canvas/echarts.min.js";
import "./index.scss";

// 预测建议数据类型
interface PredictionSuggestion {
  id: number;
  productName: string;
  productType: string;
  demandChange: number;
  suggestion: string;
  confidence: number;
  updateTime: string;
}

// 高德 API Key
const AMAP_KEY = "6190b089bf651751d48bab9b7a36f8c7";

// 模拟农产品价格数据
const productTypes = [
  { id: "vegetables", name: "蔬菜" },
  { id: "fruits", name: "水果" },
  { id: "grains", name: "粮食" },
];

const priceData = {
  vegetables: {
    sevenDays: {
      dates: [
        "2 月 22",
        "2 月 23",
        "2 月 24",
        "2 月 25",
        "2 月 26",
        "2 月 27",
        "2 月 28",
      ],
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
      dates: [
        "2 月 22",
        "2 月 23",
        "2 月 24",
        "2 月 25",
        "2 月 26",
        "2 月 27",
        "2 月 28",
      ],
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
      dates: [
        "2 月 22",
        "2 月 23",
        "2 月 24",
        "2 月 25",
        "2 月 26",
        "2 月 27",
        "2 月 28",
      ],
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
  const pageLayoutRef = useRef<PageLayoutRef>(null);
  const [currentProduct, setCurrentProduct] = useState<string | number>(
    "vegetables",
  );
  const [timeRange, setTimeRange] = useState<"sevenDays" | "thirtyDays">(
    "sevenDays",
  );
  const [riskData, setRiskData] = useState<RiskWarning[]>([
    {
      id: 1,
      title: "默认",
      content: "",
      time: "",
    },
  ]);
  const [predictionData] = useState<PredictionSuggestion[]>([
    {
      id: 1,
      productName: "番茄",
      productType: "vegetables",
      demandChange: 15,
      suggestion: "需求量上升 15%，建议增种 20%",
      confidence: 85,
      updateTime: "2026-03-25 10:00",
    },
    {
      id: 2,
      productName: "苹果",
      productType: "fruits",
      demandChange: -8,
      suggestion: "需求量下降 8%，建议减少库存，避免积压",
      confidence: 78,
      updateTime: "2026-03-25 10:00",
    },
    {
      id: 3,
      productName: "大米",
      productType: "grains",
      demandChange: 5,
      suggestion: "需求稳定上升 5%，建议保持正常种植节奏",
      confidence: 92,
      updateTime: "2026-03-25 10:00",
    },
  ]);

  // 获取当前产品的价格数据
  const currentData = priceData[currentProduct][timeRange];

  // 获取最新的价格数据用于顶部统计显示
  const latestAvgPrice =
    currentData.avgPrices[currentData.avgPrices.length - 1];
  const latestMinPrice =
    currentData.minPrices[currentData.minPrices.length - 1];
  const latestMaxPrice =
    currentData.maxPrices[currentData.maxPrices.length - 1];

  // 构建图表配置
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
      left: "8%",
      right: "6%",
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
        show: false,
      },
    },
    yAxis: {
      type: "value",
      position: "left",
      offset: 5,
      axisLabel: {
        formatter: "{value} 元/斤",
        fontSize: 10,
        margin: 20,
      },
      axisTick: {
        show: false,
      },
      splitLine: {
        show: true,
        lineStyle: {
          type: "dashed",
          opacity: 0.3,
        },
      },
    },
    series: [
      {
        name: "每日价格",
        type: "line",
        data: currentData.avgPrices,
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
        symbolSize: 1,
      },
    ],
  };

  const [currentCity, setCurrentCity] = useState<string>("");
  const [locationInfo, setLocationInfo] = useState<{
    city: string;
    district: string;
    lat: number;
    lon: number;
  } | null>(null);
  const [msgShow, SetMsgShow] = useState(false);

  // 图表实例引用
  const chartRef = useRef<any>(null);
  const ecCanvasRef = useRef<any>(null);

  // 初始化图表
  const initChart = (
    canvas: any,
    width: number,
    height: number,
    dpr: number,
  ) => {
    const chart = echarts.init(canvas, null, {
      width,
      height,
      devicePixelRatio: dpr,
    });
    canvas.setChart(chart);
    chart.setOption(chartOption);
    chartRef.current = chart;
    return chart;
  };

  // ec 配置 - 懒加载模式
  const [ec, setEc] = useState({ lazyLoad: true, disableTouch: false });

  useEffect(() => {
    // 获取用户当前位置
    Taro.getLocation({
      type: "gcj02",
      isHighAccuracy: true,
      success: (res) => {
        console.log("位置信息:", res);
      },
      fail: (err) => {
        console.error("获取位置失败:", err);
        SetMsgShow(true);
        setCurrentCity("位置获取失败");
      },
    });
  }, []);

  // 调用后端 API 获取风险预警数据
  useEffect(() => {
    const fetchRiskWarning = async () => {
      if (!locationInfo) return;
      try {
        const data = await getRiskWarning(locationInfo);
        console.log("风险预警数据:", data);
        if (Array.isArray(data)) {
          pageLayoutRef.current?.showSucMsg("获取风险预警成功");
          setRiskData(data);
        }
      } catch (err) {
        pageLayoutRef.current?.showErrMsg(err);
      }
    };
    fetchRiskWarning();
  }, [locationInfo]);

  // 当 option 变化时更新图表
  useEffect(() => {
    if (chartRef.current && chartOption) {
      chartRef.current.setOption(chartOption, true);
    }
  }, [chartOption]);

  // 组件卸载时清理图表
  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.dispose();
        chartRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <PageLayout ref={pageLayoutRef} title="行情大厅">
        <View>
          {/* 风险预警展示区 */}
          <View
            style={{
              height: "25%",
              backgroundColor: "#fff",
              padding: "16px 16px 0 16px",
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
              风险预警（当前位置：{currentCity}）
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
                    title={item.title}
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

          {/* 价格走势图区域 */}
          <View
            style={{
              backgroundColor: "#fff",
              padding: "16px",
              paddingTop: "8px",
              display: "flex",
              flex: 1,
              flexDirection: "column",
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
              价格走势
            </Text>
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
                        <Text>更新时间：2026-02-28 11:59</Text>
                        <Text style={{ marginLeft: "16px" }}>单位：元/斤</Text>
                      </View>
                    </View>

                    {/* 系统预测建议模块 */}
                    <View
                      style={{
                        backgroundColor: "#f9f9f9",
                        borderRadius: "8px",
                        padding: "12px",
                        marginBottom: "12px",
                      }}
                    >
                      <View
                        style={{
                          display: "flex",
                          alignItems: "center",
                          marginBottom: "10px",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: "15px",
                            fontWeight: "bold",
                            color: "#333",
                          }}
                        >
                          系统预测建议
                        </Text>
                        <View
                          style={{
                            marginLeft: "8px",
                            backgroundColor: "#e6f7ff",
                            padding: "2px 8px",
                            borderRadius: "10px",
                          }}
                        >
                          <Text style={{ fontSize: "11px", color: "#1890ff" }}>
                            AI 智能推荐
                          </Text>
                        </View>
                      </View>

                      {predictionData
                        .filter((item) => item.productType === currentProduct)
                        .map((item) => (
                          <View
                            key={item.id}
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              padding: "10px",
                              backgroundColor: "#fff",
                              borderRadius: "6px",
                              marginBottom: "8px",
                              borderLeft: "3px solid #1890ff",
                            }}
                          >
                            <View
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: "4px",
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: "14px",
                                  fontWeight: "bold",
                                  color: "#333",
                                }}
                              >
                                {item.productName}
                              </Text>
                              <View
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "6px",
                                }}
                              >
                                <Text
                                  style={{
                                    fontSize: "12px",
                                    color:
                                      item.demandChange >= 0
                                        ? "#52c41a"
                                        : "#ff4d4f",
                                    fontWeight: "bold",
                                  }}
                                >
                                  {item.demandChange >= 0 ? "+" : ""}
                                  {item.demandChange}%
                                </Text>
                                <Text
                                  style={{
                                    fontSize: "10px",
                                    color: "#999",
                                    backgroundColor: "#f5f5f5",
                                    padding: "1px 4px",
                                    borderRadius: "3px",
                                  }}
                                >
                                  置信度 {item.confidence}%
                                </Text>
                              </View>
                            </View>
                            <Text
                              style={{
                                fontSize: "12px",
                                color: "#666",
                                lineHeight: 1.5,
                              }}
                            >
                              {item.suggestion}
                            </Text>
                            <Text
                              style={{
                                fontSize: "10px",
                                color: "#999",
                                marginTop: "4px",
                              }}
                            >
                              更新时间：{item.updateTime}
                            </Text>
                          </View>
                        ))}
                    </View>

                    {/* Echarts 图表 */}
                    <View style={{ height: "280px", width: "100%" }}>
                      <ec-canvas
                        id="mychart"
                        canvas-id="mychart"
                        ec={{ onInit: initChart }}
                      />

                      <View
                        style={{ display: "flex", justifyContent: "center" }}
                      >
                        <Button
                          type={
                            timeRange === "sevenDays" ? "primary" : "default"
                          }
                          size="small"
                          onClick={() => setTimeRange("sevenDays")}
                          style={{ marginRight: "8px" }}
                        >
                          7 天
                        </Button>
                        <Button
                          type={
                            timeRange === "thirtyDays" ? "primary" : "default"
                          }
                          size="small"
                          onClick={() => setTimeRange("thirtyDays")}
                        >
                          30 天
                        </Button>
                      </View>
                    </View>
                  </Tabs.TabPane>
                ))}
              </Tabs>
            </View>
          </View>
        </View>
      </PageLayout>
    </>
  );
};

export default HomePage;
