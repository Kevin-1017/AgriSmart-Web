import React, { useRef, useState } from "react";
import { View, Text } from "@tarojs/components";
import {
  SearchBar,
  Button,
  Dialog,
  HoverButton,
} from "@nutui/nutui-react-taro";
import { Plus } from "@nutui/icons-react-taro";
import Taro, { useDidShow } from "@tarojs/taro";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { getOrderList } from "@/services/api/order";
import "dayjs/locale/zh-cn";
import "./purchase-hall.scss";

// 初始化 dayjs 相对时间插件
dayjs.extend(relativeTime);
dayjs.locale("zh-cn");

// 格式化时间戳为 "X 分钟前"
const formatTimeAgo = (timestamp: string | number) => {
  return dayjs(Number(timestamp)).fromNow();
};

// 类型定义
type OrderType = "purchase" | "supply";

interface Order {
  id: number;
  productName: string;
  quantity: number;
  unit: string;
  price?: number;
  description: string;
  sourceLocation: string;
  deliveryAddress: string;
  publisherName: string;
  publisherPhone: string;
  publishTime: string;
  type: OrderType;
}

const PurchaseHallPage: React.FC = () => {
  const user = useSelector((state: RootState) => state.user);
  const pageLayoutRef = useRef<PageLayoutRef>(null);

  const [ordersState, setOrdersState] = useState<Order[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [showContactDialog, setShowContactDialog] = useState(false);
  const [currentPhone, setCurrentPhone] = useState("");
  const [currentPublisher, setCurrentPublisher] = useState("");

  // 获取采购订单列表
  const getPurchaseOrderList = async (params: {
    type: string;
    publisherPhone?: string;
    productName?: string;
  }) => {
    try {
      const res = await getOrderList(params);
      if (res) {
        setOrdersState(res);
      }
    } catch (error) {
      console.error("获取订单列表失败:", error);
      pageLayoutRef?.current?.showErrMsg("获取订单列表失败");
    }
  };

  useDidShow(() => {
    getPurchaseOrderList({
      type: "purchase",
    });
  });

  // 搜索按钮点击
  const handleSearchClick = () => {
    getPurchaseOrderList({
      type: "purchase",
      productName: searchValue,
    });
  };

  const handleClearSearch = () => {
    setSearchValue("");
    getPurchaseOrderList({
      type: "purchase",
    });
  };

  const handleContact = (order: Order) => {
    setCurrentPhone(order.publisherPhone);
    setCurrentPublisher(order.publisherName);
    setShowContactDialog(true);
  };

  const handleCall = () => {
    Taro.makePhoneCall({
      phoneNumber: currentPhone,
    });
    setShowContactDialog(false);
  };

  const handlePublish = () => {
    if (!user.isLoggedIn) {
      pageLayoutRef.current?.showErrMsg("请先登录");
      setTimeout(() => Taro.navigateTo({ url: "/pages/login/login" }), 1000);
      return;
    }
    // 跳转到发布页面（采购类型）
    Taro.navigateTo({ url: "/pages/publish/publish?type=purchase" });
  };

  return (
    <PageLayout ref={pageLayoutRef} title="采购大厅">
      <View className="purchase-hall-container">
        {/* 搜索框 */}
        <View className="search-section">
          <SearchBar
            placeholder="搜索农产品名称、收货地"
            value={searchValue}
            onChange={(val) => {
              setSearchValue(val);
            }}
            onClear={handleClearSearch}
            rightIn={<Text onClick={handleSearchClick}>搜索</Text>}
            shape="round"
          />
        </View>

        {/* 订单列表 */}
        <View className="order-list">
          {ordersState.length === 0 ? (
            <View className="empty-state">
              <Text>暂无订单</Text>
            </View>
          ) : (
            ordersState.map((order) => (
              <View key={order.id} className="order-item">
                {/* 头部：产品名称和发布时间 */}
                <View className="order-header">
                  <Text className="product-name">{order.productName}</Text>
                  <Text className="publish-time">
                    {formatTimeAgo(order.publishTime)}
                  </Text>
                </View>

                {/* 数量和价格 */}
                <View className="order-quantity">
                  <Text className="quantity-text">
                    {order.quantity}
                    {order.unit}
                  </Text>
                  {order.price && (
                    <View className="price-tag">
                      <Text>
                        ¥{order.price}/{order.unit}
                      </Text>
                    </View>
                  )}
                </View>

                {/* 订单信息 */}
                <View className="order-description">
                  <Text>{order.description}</Text>
                </View>

                {/* 期望货源地 */}
                <View className="order-info-row">
                  <Text className="info-label">期望货源地：</Text>
                  <Text className="info-value">{order.sourceLocation}</Text>
                </View>

                {/* 收货地址 */}
                <View className="order-info-row">
                  <Text className="info-label">收货地址：</Text>
                  <Text className="info-value">{order.deliveryAddress}</Text>
                </View>

                {/* 底部：按钮区域 */}
                <View className="order-footer">
                  <View className="hall-footer">
                    <View className="publisher-info">
                      <Text>{order.publisherName}</Text>
                      <Text className="verified-tag">个人认证</Text>
                    </View>
                    <Button
                      type="success"
                      size="small"
                      className="contact-btn"
                      onClick={() => handleContact(order)}
                    >
                      去联系
                    </Button>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </View>

      {/* 发布按钮 */}
      <HoverButton className="hover-button">
        <HoverButton.Item icon={<Plus />} onClick={handlePublish}>
          发布采购
        </HoverButton.Item>
      </HoverButton>

      {/* 联系弹窗 */}
      <Dialog
        visible={showContactDialog}
        title="采购商联系方式"
        onCancel={() => setShowContactDialog(false)}
        onConfirm={handleCall}
        cancelText="取消"
        confirmText="一键拨号"
      >
        <View className="contact-dialog">
          <Text className="publisher-name">{currentPublisher}</Text>
          <Text className="phone-number">{currentPhone}</Text>
        </View>
      </Dialog>
    </PageLayout>
  );
};

export default PurchaseHallPage;
