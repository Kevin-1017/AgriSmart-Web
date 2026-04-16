import { useRef, useState, useEffect } from "react";
import { View, Text } from "@tarojs/components";
import { SearchBar } from "@nutui/nutui-react-taro";
import Taro, { useRouter } from "@tarojs/taro";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
// @ts-ignore
import * as echarts from "../../components/ec-canvas/echarts.min.js";
import {
  getPriceTrend,
  type ProductPriceTrendResponse,
} from "@/services/api/price-trend";
import "./price-trend.scss";

const PriceTrendPage = () => {
  const router = useRouter();
  const pageLayoutRef = useRef<PageLayoutRef>(null);
  const [searchValue, setSearchValue] = useState<string>("");
  const [priceTrendData, setPriceTrendData] =
    useState<ProductPriceTrendResponse | null>(null);
  const [hasData, setHasData] = useState<boolean>(true);
  const productPrams = router.params?.product || "苹果";
  const [productName, setProductName] = useState<string>(productPrams);
  // 图表实例引用
  const originChartRef = useRef<any>(null);
  const wholesaleChartRef = useRef<any>(null);

  // 初始加载数据 - 从路由参数获取产品名称
  useEffect(() => {
    fetchPriceData(productPrams);
  }, []);

  // 当 option 变化时更新图表
  useEffect(() => {
    if (originChartRef.current && priceTrendData) {
      originChartRef.current.setOption(originChartOption, true);
    }
    if (wholesaleChartRef.current && priceTrendData) {
      wholesaleChartRef.current.setOption(wholesaleChartOption, true);
    }
  }, [priceTrendData]);

  // 组件卸载时清理图表
  useEffect(() => {
    return () => {
      if (originChartRef.current) {
        try {
          originChartRef.current.clear();
        } catch (e) {
          console.error("清理 origin 图表失败:", e);
        }
        originChartRef.current = null;
      }
      if (wholesaleChartRef.current) {
        try {
          wholesaleChartRef.current.clear();
        } catch (e) {
          console.error("清理 wholesale 图表失败:", e);
        }
        wholesaleChartRef.current = null;
      }
    };
  }, []);

  // 获取当前产品的价格数据
  const originData = priceTrendData?.origin || [];
  const wholesaleData = priceTrendData?.wholesale || [];

  // 构建图表显示的日期和价格数据
  const originChartDates = originData.map((item) => {
    const date = new Date(item.priceDate);
    return `${date.getMonth() + 1}-${date.getDate()}`;
  });
  const originChartPrices = originData.map((item) => item.price);
  const originChartUnit = originData.length > 0 ? originData[0].unit : "";

  // 计算产地货源价格 Y 轴范围（刻度均匀）
  const originMinPrice =
    originChartPrices.length > 0 ? Math.min(...originChartPrices) : 0;
  const originMaxPrice =
    originChartPrices.length > 0 ? Math.max(...originChartPrices) : 0;
  const originPriceRange = originMaxPrice - originMinPrice;

  // 计算合适的刻度间隔（目标 5-6 个刻度）
  const originTargetTicks = 5;
  let originRawInterval =
    originPriceRange > 0 ? originPriceRange / originTargetTicks : 1;
  const originMagnitude = Math.pow(
    10,
    Math.floor(Math.log10(originRawInterval)),
  );
  const originNormalized = originRawInterval / originMagnitude;
  let originNiceInterval: number;
  if (originNormalized < 1.5) {
    originNiceInterval = 1 * originMagnitude;
  } else if (originNormalized < 3.5) {
    originNiceInterval = 2 * originMagnitude;
  } else if (originNormalized < 7.5) {
    originNiceInterval = 5 * originMagnitude;
  } else {
    originNiceInterval = 10 * originMagnitude;
  }

  const originYAxisMin = parseFloat(
    (
      Math.floor(originMinPrice / originNiceInterval) * originNiceInterval
    ).toFixed(2),
  );
  const originYAxisMax = parseFloat(
    (
      Math.ceil(originMaxPrice / originNiceInterval) * originNiceInterval
    ).toFixed(2),
  );

  const wholesaleChartDates = wholesaleData.map((item) => {
    const date = new Date(item.priceDate);
    return `${date.getMonth() + 1}-${date.getDate()}`;
  });
  const wholesaleChartPrices = wholesaleData.map((item) => item.price);
  const wholesaleChartUnit =
    wholesaleData.length > 0 ? wholesaleData[0].unit : "";

  // 计算销地批发市场价格 Y 轴范围（刻度均匀）
  const wholesaleMinPrice =
    wholesaleChartPrices.length > 0 ? Math.min(...wholesaleChartPrices) : 0;
  const wholesaleMaxPrice =
    wholesaleChartPrices.length > 0 ? Math.max(...wholesaleChartPrices) : 0;
  const wholesalePriceRange = wholesaleMaxPrice - wholesaleMinPrice;

  // 计算合适的刻度间隔（目标 5-6 个刻度）
  const wholesaleTargetTicks = 5;
  let wholesaleRawInterval =
    wholesalePriceRange > 0 ? wholesalePriceRange / wholesaleTargetTicks : 1;
  const wholesaleMagnitude = Math.pow(
    10,
    Math.floor(Math.log10(wholesaleRawInterval)),
  );
  const wholesaleNormalized = wholesaleRawInterval / wholesaleMagnitude;
  let wholesaleNiceInterval: number;
  if (wholesaleNormalized < 1.5) {
    wholesaleNiceInterval = 1 * wholesaleMagnitude;
  } else if (wholesaleNormalized < 3.5) {
    wholesaleNiceInterval = 2 * wholesaleMagnitude;
  } else if (wholesaleNormalized < 7.5) {
    wholesaleNiceInterval = 5 * wholesaleMagnitude;
  } else {
    wholesaleNiceInterval = 10 * wholesaleMagnitude;
  }

  const wholesaleYAxisMin = parseFloat(
    (
      Math.floor(wholesaleMinPrice / wholesaleNiceInterval) *
      wholesaleNiceInterval
    ).toFixed(2),
  );
  const wholesaleYAxisMax = parseFloat(
    (
      Math.ceil(wholesaleMaxPrice / wholesaleNiceInterval) *
      wholesaleNiceInterval
    ).toFixed(2),
  );

  // 构建产地货源价格图表配置
  const originChartOption = {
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
      data: originChartDates,
      axisLabel: {
        fontSize: 10,
      },
      axisTick: {
        show: false,
      },
    },
    yAxis: {
      type: "value",
      min: originYAxisMin,
      max: originYAxisMax,
      interval: originNiceInterval,
      position: "left",
      offset: 5,
      axisLabel: {
        formatter: "{value} " + originChartUnit,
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
        data: originChartPrices,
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

  // 构建销地批发市场价格图表配置
  const wholesaleChartOption = {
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
      data: wholesaleChartDates,
      axisLabel: {
        fontSize: 10,
      },
      axisTick: {
        show: false,
      },
    },
    yAxis: {
      type: "value",
      min: wholesaleYAxisMin,
      max: wholesaleYAxisMax,
      interval: wholesaleNiceInterval,
      position: "left",
      offset: 5,
      axisLabel: {
        formatter: "{value} " + wholesaleChartUnit,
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
        name: "销地批发市场价格",
        type: "line",
        data: wholesaleChartPrices,
        smooth: true,
        itemStyle: {
          color: "#52c41a",
        },
        lineStyle: {
          color: "#52c41a",
        },
        emphasis: {
          disabled: true,
        },
        symbolSize: 1,
      },
    ],
  };

  // 初始化图表
  const initOriginChart = (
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
    chart.setOption(originChartOption);
    originChartRef.current = chart;
    return chart;
  };

  const initWholesaleChart = (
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
    chart.setOption(wholesaleChartOption);
    wholesaleChartRef.current = chart;
    return chart;
  };

  // 获取价格数据
  const fetchPriceData = async (product: string) => {
    try {
      const data = await getPriceTrend({ product });
      if (
        data &&
        ((data.origin && data.origin.length > 0) ||
          (data.wholesale && data.wholesale.length > 0))
      ) {
        setPriceTrendData(data);
        setHasData(true);
      } else {
        setHasData(false);
        setPriceTrendData(null);
      }
    } catch (error) {
      setHasData(false);
      setPriceTrendData(null);
      pageLayoutRef.current?.showErrMsg("获取价格数据失败");
    }
  };

  // 搜索按钮点击
  const handleSearchClick = async () => {
    if (!searchValue.trim()) {
      // 如果搜索框为空，重置为默认产品
      setSearchValue("");
      setProductName(productPrams);
      await fetchPriceData(productPrams);
      return;
    }
    setSearchValue(searchValue.trim());
    setProductName(searchValue.trim());
    await fetchPriceData(searchValue.trim());
  };

  // 清空搜索
  const handleClearSearch = () => {
    setSearchValue("");
    setProductName(productPrams);
    fetchPriceData(productPrams);
  };

  // 计算产地货源价格统计数据（用于顶部显示，从原始数据取）
  const originLatestPrice =
    priceTrendData?.origin && priceTrendData.origin.length > 0
      ? priceTrendData.origin[priceTrendData.origin.length - 1].price
      : 0;

  // 计算销地批发市场价格统计数据（用于顶部显示，从原始数据取）
  const wholesaleLatestPrice =
    priceTrendData?.wholesale && priceTrendData.wholesale.length > 0
      ? priceTrendData.wholesale[priceTrendData.wholesale.length - 1].price
      : 0;

  return (
    <>
      <PageLayout ref={pageLayoutRef} title="价格行情" showBack>
        <View className="price-trend-page">
          <SearchBar
            placeholder="搜索产品名称"
            shape="round"
            value={searchValue}
            onChange={(val) => {
              setSearchValue(val);
            }}
            onClear={handleClearSearch}
            rightIn={<Text onClick={handleSearchClick}>搜索</Text>}
            className="search-section"
          />

          {!hasData ? (
            // 无数据时显示提示
            <View className="no-data">
              <Text className="no-data-text">暂未加入{searchValue}此产品</Text>
            </View>
          ) : (
            <>
              {/* 产地货源价格图表 */}
              <View className="chart-container">
                <Text className="chart-title">{productName}产地货源价格</Text>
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
                        最新价格
                      </Text>
                      <Text
                        style={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#333",
                        }}
                      >
                        {originLatestPrice.toFixed(2)}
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
                        周期最低价
                      </Text>
                      <Text
                        style={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#333",
                        }}
                      >
                        {originMinPrice.toFixed(2)}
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
                        周期最高价
                      </Text>
                      <Text
                        style={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#333",
                        }}
                      >
                        {originMaxPrice.toFixed(2)}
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
                    <Text>更新时间：{new Date().toLocaleDateString()}</Text>
                    <Text style={{ marginLeft: "16px" }}>
                      单位：{originChartUnit}
                    </Text>
                  </View>
                </View>
                <View className="chart-wrapper">
                  <ec-canvas
                    id="origin-chart"
                    canvas-id="origin-chart"
                    ec={{ onInit: initOriginChart }}
                  />
                </View>
              </View>

              {/* 销地批发市场价格图表 */}
              <View className="chart-container">
                <Text className="chart-title">
                  {productName}销地批发市场价格
                </Text>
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
                        最新价格
                      </Text>
                      <Text
                        style={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#333",
                        }}
                      >
                        {wholesaleLatestPrice.toFixed(2)}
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
                        周期最低价
                      </Text>
                      <Text
                        style={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#333",
                        }}
                      >
                        {wholesaleMinPrice.toFixed(2)}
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
                        周期最高价
                      </Text>
                      <Text
                        style={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#333",
                        }}
                      >
                        {wholesaleMaxPrice.toFixed(2)}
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
                    <Text>更新时间：{new Date().toLocaleDateString()}</Text>
                    <Text style={{ marginLeft: "16px" }}>
                      单位：{wholesaleChartUnit}
                    </Text>
                  </View>
                </View>
                <View className="chart-wrapper">
                  <ec-canvas
                    id="wholesale-chart"
                    canvas-id="wholesale-chart"
                    ec={{ onInit: initWholesaleChart }}
                  />
                </View>
              </View>
            </>
          )}
        </View>
      </PageLayout>
    </>
  );
};

export default PriceTrendPage;
