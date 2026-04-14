import React, { useRef, useState, useEffect } from "react";
import { View, Text } from "@tarojs/components";
import {
  SearchBar,
  Button,
  Dialog,
  Popup,
  Input,
  HoverButton,
  Form,
  FormItem,
  Picker,
} from "@nutui/nutui-react-taro";
import { Plus } from "@nutui/icons-react-taro";
import Taro, { useRouter, useDidShow } from "@tarojs/taro";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { getOrderList, deleteOrder, updateOrder } from "@/services/api/order";
import "dayjs/locale/zh-cn";
import "./my-order.scss";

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
  publisherName?: string;
  publisherPhone?: string;
  publishTime: string;
  type: OrderType;
}

// 单位选项
const UNIT_OPTIONS = [
  [
    { label: "吨", value: "吨" },
    { label: "斤", value: "斤" },
    { label: "公斤", value: "公斤" },
    { label: "箱", value: "箱" },
    { label: "件", value: "件" },
  ],
];

const MyOrderPage: React.FC = () => {
  const router = useRouter();
  const user = useSelector((state: RootState) => state.user);
  const pageLayoutRef = useRef<PageLayoutRef>(null);
  const [form] = Form.useForm();

  // 从路由参数获取订单类型
  const orderType = (router.params?.type as OrderType) || "supply";
  const [ordersState, setOrdersState] = useState<Order[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [currentDeleteId, setCurrentDeleteId] = useState<number>(0);
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [showUnitPicker, setShowUnitPicker] = useState(false);

  const pageTitle = orderType === "supply" ? "我的供应" : "我的采购";
  const publishButtonText = orderType === "supply" ? "发布供应" : "发布采购";

  // 获取订单列表
  const getOrderListApi = async (params: {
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
    // 每次页面显示时都重新加载订单（包括从发布页返回）
    getOrderListApi({
      type: orderType,
      publisherPhone: user.phone,
    });
  });

  // 搜索按钮点击
  const handleSearchClick = () => {
    getOrderListApi({
      type: orderType,
      publisherPhone: user.phone,
      productName: searchValue,
    });
  };

  const handleClearSearch = () => {
    setSearchValue("");
    getOrderListApi({
      type: orderType,
      publisherPhone: user.phone,
    });
  };

  const handleDelete = (orderId: number) => {
    setCurrentDeleteId(orderId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    try {
      const res = await deleteOrder(currentDeleteId);
      if (res) {
        pageLayoutRef.current?.showSucMsg("删除成功");
      }
    } catch (error) {
      console.error("删除订单失败:", error);
      pageLayoutRef.current?.showErrMsg("删除订单失败");
    }
    setShowDeleteDialog(false);
    setCurrentDeleteId(0);
    getOrderListApi({
      type: orderType,
      publisherPhone: user.phone,
    });
  };

  const handleEdit = (order: Order) => {
    setEditingOrder(order);
    setShowEditPopup(true);
    // 延迟设置表单值，确保 Form 已经挂载
    setTimeout(() => {
      try {
        form.setFieldsValue({
          productName: order.productName,
          quantity: order.quantity,
          unit: order.unit,
          price: order.price || 0,
          description: order.description,
          sourceLocation: order.sourceLocation,
          deliveryAddress: order.deliveryAddress,
        });
      } catch (error) {
        console.warn("设置表单值失败:", error);
      }
    }, 200);
  };

  // 当编辑弹窗关闭时，清空编辑状态
  useEffect(() => {
    if (!showEditPopup) {
      setEditingOrder(null);
    }
  }, [showEditPopup]);

  const handleEditConfirm = async (values: any) => {
    if (!editingOrder || !editingOrder.id) return;
    try {
      const res = await updateOrder(editingOrder.id, {
        productName: values.productName,
        quantity: Number(values.quantity),
        unit: values.unit,
        ...(orderType === "supply" && { price: Number(values.price) }),
        description: values.description,
        sourceLocation: values.sourceLocation,
        deliveryAddress: values.deliveryAddress,
      });
      if (res) {
        pageLayoutRef.current?.showSucMsg("修改成功");
        setShowEditPopup(false);
        // 重新加载列表
        getOrderListApi({
          type: orderType,
          publisherPhone: user.phone,
        });
      }
    } catch (error) {
      console.error("修改订单失败:", error);
      pageLayoutRef.current?.showErrMsg("修改订单失败");
    }
  };

  const handlePublish = () => {
    // 跳转到发布页面
    Taro.navigateTo({ url: `/pages/publish/publish?type=${orderType}` });
  };

  return (
    <PageLayout ref={pageLayoutRef} title={pageTitle} showBack>
      <View className="my-order-container">
        {/* 搜索框 */}
        <View className="search-section">
          <SearchBar
            placeholder={
              orderType === "supply" ? "搜索农产品名称" : "搜索产品名称、收货地"
            }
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

                {/* 货源地 */}
                <View className="order-info-row">
                  <Text className="info-label">
                    {orderType === "supply" ? "货源地：" : "期望货源地："}
                  </Text>
                  <Text className="info-value">{order.sourceLocation}</Text>
                </View>

                {/* 发货地址 */}
                <View className="order-info-row">
                  <Text className="info-label">
                    {orderType === "supply" ? "发货地址：" : "收货地址："}
                  </Text>
                  <Text className="info-value">{order.deliveryAddress}</Text>
                </View>

                {/* 底部：按钮区域 */}
                <View className="order-footer">
                  <View className="my-order-actions">
                    <Button
                      type="danger"
                      size="small"
                      className="action-btn"
                      onClick={() => handleDelete(order.id)}
                    >
                      删除
                    </Button>
                    <Button
                      type="success"
                      size="small"
                      className="action-btn"
                      onClick={() => handleEdit(order)}
                    >
                      编辑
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
          {publishButtonText}
        </HoverButton.Item>
      </HoverButton>

      {/* 删除确认弹窗 */}
      <Dialog
        visible={showDeleteDialog}
        title="确认删除"
        content="确定要删除这条订单吗？"
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={confirmDelete}
        cancelText="取消"
        confirmText="删除"
      />

      {/* 编辑弹窗 */}
      <Popup
        visible={showEditPopup}
        position="bottom"
        round
        style={{ height: "55%" }}
        onClose={() => setShowEditPopup(false)}
      >
        <View className="edit-popup">
          <View className="popup-header">
            <View className="popup-title">编辑订单</View>
            <Button
              type="success"
              className="submit-btn"
              onClick={() => form.submit()}
            >
              保存
            </Button>
          </View>
          <View className="form-container">
            <Form form={form} onFinish={handleEditConfirm}>
              <FormItem name="productName" label="产品名称">
                <Input placeholder="请输入产品名称" />
              </FormItem>
              <FormItem name="quantity" label="数量">
                <Input placeholder="请输入数量" type="digit" />
              </FormItem>
              {orderType === "supply" && (
                <FormItem name="price" label="价格">
                  <Input placeholder="请输入价格" type="digit" />
                </FormItem>
              )}
              <FormItem name="unit" label="单位">
                <Input
                  placeholder="请选择单位"
                  onClick={() => setShowUnitPicker(true)}
                  readOnly
                />
              </FormItem>
              <FormItem
                name="deliveryAddress"
                label={orderType === "supply" ? "发货地址" : "收货地址"}
              >
                <Input
                  placeholder={
                    orderType === "supply" ? "请输入发货地址" : "请输入收货地址"
                  }
                />
              </FormItem>
              <FormItem name="description" label="订单信息">
                <Input placeholder="请输入订单信息" />
              </FormItem>
              <FormItem
                name="sourceLocation"
                label={orderType === "supply" ? "货源地" : "期望货源地"}
              >
                <Input
                  placeholder={
                    orderType === "supply" ? "请输入货源地" : "请输入期望货源地"
                  }
                />
              </FormItem>
            </Form>
          </View>
        </View>
      </Popup>

      <Picker
        title="请选择单位"
        visible={showUnitPicker}
        options={UNIT_OPTIONS}
        onClose={() => setShowUnitPicker(false)}
        onConfirm={(_, value) => {
          form.setFieldsValue({ unit: value[0] });
          setShowUnitPicker(false);
        }}
      />
    </PageLayout>
  );
};

export default MyOrderPage;
