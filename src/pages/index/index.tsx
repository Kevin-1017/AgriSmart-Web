import { useRef, useState, useEffect } from "react";
import { View, Text } from "@tarojs/components";
import { Tabs } from "@nutui/nutui-react-taro";
import Taro from "@tarojs/taro";
import { getRiskWarning, type RiskWarning } from "@/services/api/risk-warning";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
import {
  getPriceTrend,
  getProductSuggestion,
  PricePredictionResponse,
  ProductPriceTrendResponse,
} from "../../services/api/price-trend";
// @ts-ignore
import * as echarts from "../../components/ec-canvas/echarts.min.js";
import "./index.scss";

// 高德 API Key
const AMAP_KEY = "6190b089bf651751d48bab9b7a36f8c7";

const productTypes = [
  { id: "pg", name: "苹果" },
  { id: "qz", name: "茄子" },
  { id: "xg", name: "西瓜" },
];

const HomePage = () => {
  const pageLayoutRef = useRef<PageLayoutRef>(null);
  const [currentProduct, setCurrentProduct] = useState<string>(
    productTypes[0].id,
  );
  const [priceTrendData, setPriceTrendData] =
    useState<ProductPriceTrendResponse | null>(null);
  const [riskData, setRiskData] = useState<RiskWarning[]>([]);
  const [predictionData, setPredictionData] =
    useState<PricePredictionResponse | null>(null);
  const [currentCity, setCurrentCity] = useState<string>("");
  const [locationInfo, setLocationInfo] = useState<{
    city: string;
    district: string;
    lat: number;
    lon: number;
  } | null>(null);

  // 图表实例引用
  const chartRef = useRef<any>(null);

  useEffect(() => {
    fetchData();
    fetchPrediction();
  }, [currentProduct]);

  useEffect(() => {
    fetchRiskWarning();
  }, [locationInfo]);

  // 获取用户当前位置
  useEffect(() => {
    Taro.getLocation({
      type: "gcj02",
      isHighAccuracy: true,
      success: (res) => {
        console.log("位置信息:", res);
        console.log("纬度:", res.latitude);
        console.log("经度:", res.longitude);

        // 调用高德地图逆地理编码 API 获取城市信息（使用原生 Taro.request）
        Taro.request({
          url: "https://restapi.amap.com/v3/geocode/regeo",
          method: "GET",
          data: {
            location: `${res.longitude},${res.latitude}`, // 经度在前，纬度在后
            key: AMAP_KEY,
            extensions: "base",
          },
          success: (apiRes) => {
            console.log("逆地理编码结果:", apiRes);
            if (apiRes.statusCode === 200 && apiRes.data?.regeocode) {
              const addressComponent = apiRes.data.regeocode.addressComponent;
              // 处理直辖市情况（city 为空时使用 province）
              const city = addressComponent.city || addressComponent.province;
              const district = addressComponent.district;
              setCurrentCity(`${city}${district}`);

              // 保存位置信息用于调用后端 API
              const locationData = {
                city,
                district,
                lat: res.latitude,
                lon: res.longitude,
              };
              setLocationInfo(locationData);
            } else {
              setCurrentCity("位置解析失败");
            }
          },
          fail: (err) => {
            console.error("逆地理编码请求失败:", err);
            setCurrentCity("获取城市失败");
          },
        });
      },
      fail: (err) => {
        console.error("获取位置失败:", err);
        setCurrentCity("位置获取失败");
      },
    });
  }, []);

  // 当 priceTrendData 变化时更新图表
  useEffect(() => {
    if (!chartRef.current || !priceTrendData) return;
    chartRef.current.setOption(chartOption, true);
  }, [priceTrendData, chartRef.current]);

  // 组件卸载时清理图表
  useEffect(() => {
    return () => {
      if (chartRef.current) {
        try {
          chartRef.current.clear();
        } catch (e) {
          console.error("清理图表失败:", e);
        }
        chartRef.current = null;
      }
    };
  }, []);

  // 获取当前产品的价格数据
  const currentData = priceTrendData?.origin || [];

  // 构建图表显示的日期和价格数据
  const chartDates = currentData.map((item) => {
    const date = new Date(item.priceDate);
    return `${date.getMonth() + 1}-${date.getDate()}`;
  });
  const chartPrices = currentData.map((item) => item.price);
  const chartUnit = currentData.length > 0 ? currentData[0].unit : "";

  // 计算 Y 轴范围（让波动更明显，刻度均匀）
  const minPrice = chartPrices.length > 0 ? Math.min(...chartPrices) : 0;
  const maxPrice = chartPrices.length > 0 ? Math.max(...chartPrices) : 0;
  const priceRange = maxPrice - minPrice;

  // 计算合适的刻度间隔（目标 5-6 个刻度）
  const targetTicks = 5;
  let rawInterval = priceRange > 0 ? priceRange / targetTicks : 1;

  // 将间隔调整为"好看"的数字（1, 2, 5 的倍数）
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawInterval)));
  const normalized = rawInterval / magnitude;
  let niceInterval: number;
  if (normalized < 1.5) {
    niceInterval = 1 * magnitude;
  } else if (normalized < 3.5) {
    niceInterval = 2 * magnitude;
  } else if (normalized < 7.5) {
    niceInterval = 5 * magnitude;
  } else {
    niceInterval = 10 * magnitude;
  }

  // 根据 niceInterval 重新计算 min 和 max
  const yAxisMin = parseFloat(
    (Math.floor(minPrice / niceInterval) * niceInterval).toFixed(2),
  );
  const yAxisMax = parseFloat(
    (Math.ceil(maxPrice / niceInterval) * niceInterval).toFixed(2),
  );

  // 获取最新的价格数据用于顶部统计显示（取最近 7 天）
  const last7Days = currentData.slice(-7);
  const latestAvgPrice =
    last7Days.length > 0
      ? last7Days.reduce((sum, item) => sum + item.price, 0) / last7Days.length
      : 0;
  const latestMinPrice =
    last7Days.length > 0 ? Math.min(...last7Days.map((item) => item.price)) : 0;
  const latestMaxPrice =
    last7Days.length > 0 ? Math.max(...last7Days.map((item) => item.price)) : 0;
  const latestUpdateTime =
    last7Days.length > 0 ? last7Days[last7Days.length - 1].priceDate : "";

  // 构建图表配置
  const chartOption = {
    tooltip: {
      trigger: "axis",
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
      data: chartDates,
      axisLabel: {
        fontSize: 10,
      },
      axisTick: {
        show: false,
      },
    },
    yAxis: {
      type: "value",
      min: yAxisMin,
      max: yAxisMax,
      interval: niceInterval,
      position: "left",
      offset: 5,
      axisLabel: {
        formatter: "{value} " + chartUnit,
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
        name: "产地货源价格",
        type: "line",
        data: chartPrices,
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

  const fetchData = async () => {
    try {
      const product = productTypes.find((item) => item.id === currentProduct);
      if (!product) return;
      const res = await getPriceTrend({ product: product.name });
      if (res) {
        setPriceTrendData(res);
      }
    } catch (error) {
      pageLayoutRef.current?.showErrMsg(error);
    }
  };

  const fetchPrediction = async () => {
    try {
      const product = productTypes.find((item) => item.id === currentProduct);
      if (!product) return;
      const res = await getProductSuggestion({ productName: product.name });
      if (res) {
        setPredictionData(res);
      } else {
        setPredictionData(null);
      }
    } catch (error) {
      pageLayoutRef.current?.showErrMsg(error);
    }
  };

  // 跳转到价格趋势页
  const goToPriceTrend = () => {
    const product = productTypes.find((item) => item.id === currentProduct);
    Taro.navigateTo({
      url: `/pages/price-trend/price-trend?product=${product?.name || "苹果"}`,
    });
  };

  return (
    <>
      <PageLayout ref={pageLayoutRef} title="行情大厅">
        <View className="home-page">
          {/* 风险预警展示区 */}
          <View className="risk-warning-section">
            <View className="section-header">
              <Text className="section-title">风险预警</Text>
              <Text className="location-text">{currentCity}</Text>
            </View>

            <View className="risk-list">
              {riskData.length > 0 ? (
                riskData.map((item, index) => (
                  <View key={item.id} className="risk-item">
                    <View className="risk-item-header">
                      <View className="risk-icon">!</View>
                      <Text className="risk-title">{item.title}</Text>
                      <Text className="risk-time">{item.time}</Text>
                    </View>
                    <Text className="risk-content">{item.content}</Text>
                    {index < riskData.length - 1 && (
                      <View className="risk-divider" />
                    )}
                  </View>
                ))
              ) : (
                <View className="no-risk">
                  <Text>暂未获取到风险预警</Text>
                </View>
              )}
            </View>
          </View>

          {/* 价格走势图区域 */}
          <View className="price-trend-section">
            <View className="trend-header">
              <Text className="trend-title">价格走势</Text>
              <Text className="more-link" onClick={goToPriceTrend}>
                查看更多 <Text className="arrow">›</Text>
              </Text>
            </View>
            <View className="tabs-wrapper">
              <Tabs
                value={currentProduct}
                duration={0}
                onChange={(val: string) => {
                  setCurrentProduct(val);
                }}
              >
                {productTypes.map((product) => (
                  <Tabs.TabPane title={product.name} value={product.id}>
                    {/* 顶部数据显示框 */}
                    <View className="stats-card">
                      <View className="stats-row">
                        <View className="stat-item">
                          <Text className="stat-label">七日均价</Text>
                          <Text className="stat-value">
                            {latestAvgPrice.toFixed(2)}
                          </Text>
                        </View>
                        <View className="stat-item">
                          <Text className="stat-label">七日最低价</Text>
                          <Text className="stat-value">
                            {latestMinPrice.toFixed(2)}
                          </Text>
                        </View>
                        <View className="stat-item">
                          <Text className="stat-label">七日最高价</Text>
                          <Text className="stat-value">
                            {latestMaxPrice.toFixed(2)}
                          </Text>
                        </View>
                      </View>
                      <View className="stats-footer">
                        <Text>更新时间：{latestUpdateTime}</Text>
                        <Text className="stat-unit">单位：{chartUnit}</Text>
                      </View>
                    </View>

                    {/* Echarts 图表 */}
                    {currentProduct === product.id && (
                      <View className="chart-wrapper">
                        <ec-canvas
                          id="mychart"
                          canvas-id="mychart"
                          ec={{ onInit: initChart }}
                        />
                      </View>
                    )}

                    {/* 系统预测建议模块 */}
                    <View className="prediction-section">
                      <View className="prediction-header">
                        <Text className="prediction-title">系统预测建议</Text>
                        <View className="prediction-tag">
                          <Text className="tag-text">AI 智能推荐</Text>
                        </View>
                      </View>

                      {predictionData && (
                        <View
                          className="prediction-card"
                          style={{
                            borderLeft:
                              predictionData.trend === "上涨"
                                ? "4px solid #52c41a"
                                : predictionData.trend === "下跌"
                                  ? "4px solid #ff4d4f"
                                  : "4px solid #faad14",
                          }}
                        >
                          <View className="prediction-card-header">
                            <Text className="prediction-product">
                              {predictionData.productName}
                            </Text>
                            <View className="prediction-meta">
                              <Text
                                className="trend-text"
                                style={{
                                  color:
                                    predictionData.trend === "上涨"
                                      ? "#52c41a"
                                      : predictionData.trend === "下跌"
                                        ? "#ff4d4f"
                                        : "#faad14",
                                }}
                              >
                                {predictionData.trend}
                              </Text>
                              <Text className="confidence-tag">
                                置信度{" "}
                                {(
                                  parseFloat(predictionData.confidence) * 100
                                ).toFixed(1)}
                                %
                              </Text>
                            </View>
                          </View>
                          <Text className="prediction-suggestion">
                            {predictionData.suggestionText}
                          </Text>
                          {predictionData.reasons &&
                            predictionData.reasons.length > 0 && (
                              <View className="prediction-reasons">
                                {predictionData.reasons.map(
                                  (reason: string, index: number) => (
                                    <Text key={index} className="reason-tag">
                                      {reason}
                                    </Text>
                                  ),
                                )}
                              </View>
                            )}
                        </View>
                      )}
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
