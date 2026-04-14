import { useRef, useState, useEffect } from "react";
import { View, Text } from "@tarojs/components";
import { SearchBar } from "@nutui/nutui-react-taro";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
// @ts-ignore
import * as echarts from "../../components/ec-canvas/echarts.min.js";
import {
  getPriceTrend,
  type ProductPriceTrendResponse,
} from "@/services/api/price-trend";
import "./price-trend.scss";

const PriceTrendPage = () => {
  const pageLayoutRef = useRef<PageLayoutRef>(null);
  const [searchValue, setSearchValue] = useState<string>("");
  const [priceTrendData, setPriceTrendData] =
    useState<ProductPriceTrendResponse | null>(null);
  const [hasData, setHasData] = useState<boolean>(true);
  const [pageTitle, setPageTitle] = useState<string>("苹果价格行情");

  // 图表实例引用
  const originChartRef = useRef<any>(null);
  const wholesaleChartRef = useRef<any>(null);

  // 初始加载数据
  useEffect(() => {
    fetchPriceData("苹果");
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

  // 计算 Y 轴范围（让波动更明显）
  const originMinPrice =
    originChartPrices.length > 0 ? Math.min(...originChartPrices) : 0;
  const originMaxPrice =
    originChartPrices.length > 0 ? Math.max(...originChartPrices) : 0;
  const originPriceRange = originMaxPrice - originMinPrice;
  const originYAxisMin =
    originPriceRange > 0
      ? Math.max(0, originMinPrice - originPriceRange * 0.1)
      : originMinPrice * 0.9;
  const originYAxisMax =
    originPriceRange > 0
      ? originMaxPrice + originPriceRange * 0.1
      : originMaxPrice * 1.1;

  const wholesaleChartDates = wholesaleData.map((item) => {
    const date = new Date(item.priceDate);
    return `${date.getMonth() + 1}-${date.getDate()}`;
  });
  const wholesaleChartPrices = wholesaleData.map((item) => item.price);
  const wholesaleChartUnit =
    wholesaleData.length > 0 ? wholesaleData[0].unit : "";

  // 计算销地批发市场 Y 轴范围（让波动更明显）
  const wholesaleMinPrice =
    wholesaleChartPrices.length > 0 ? Math.min(...wholesaleChartPrices) : 0;
  const wholesaleMaxPrice =
    wholesaleChartPrices.length > 0 ? Math.max(...wholesaleChartPrices) : 0;
  const wholesalePriceRange = wholesaleMaxPrice - wholesaleMinPrice;
  const wholesaleYAxisMin =
    wholesalePriceRange > 0
      ? Math.max(0, wholesaleMinPrice - wholesalePriceRange * 0.1)
      : wholesaleMinPrice * 0.9;
  const wholesaleYAxisMax =
    wholesalePriceRange > 0
      ? wholesaleMaxPrice + wholesalePriceRange * 0.1
      : wholesaleMaxPrice * 1.1;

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
      setPageTitle("苹果价格行情");
      setSearchValue("");
      await fetchPriceData("苹果");
      return;
    }
    setPageTitle(`${searchValue.trim()}价格行情`);
    setSearchValue(searchValue.trim());
    await fetchPriceData(searchValue.trim());
  };

  // 清空搜索
  const handleClearSearch = () => {
    setSearchValue("");
    setPageTitle("苹果价格行情");
    fetchPriceData("苹果");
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
      <PageLayout ref={pageLayoutRef} title={pageTitle} showBack>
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
                <Text className="chart-title">产地货源价格</Text>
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
                <Text className="chart-title">销地批发市场价格</Text>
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
