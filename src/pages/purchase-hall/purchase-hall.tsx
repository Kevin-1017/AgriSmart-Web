import React, { useRef, useState, useEffect } from "react";
import { View, Text } from "@tarojs/components";
import {
  SearchBar,
  Button,
  Dialog,
  Popup,
  Input,
  HoverButton,
} from "@nutui/nutui-react-taro";
import Taro, { useRouter } from "@tarojs/taro";
import { Plus } from "@nutui/icons-react-taro";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import { deleteOrderByUser } from "@/store/orderSlice";
import type { Order } from "@/store/orderSlice";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
import "./purchase-hall.scss";

// 模拟采购订单数据
const mockOrders: Order[] = [
  {
    id: "1",
    productName: "茶籽",
    quantity: 10,
    unit: "吨",
    description:
      "我需要采购干茶籽，无霉变，榨油用的，福建福州收货，计划采购 10 吨，有货的老板欢迎报价联系我，平台交易。",
    sourceLocation: "全国",
    deliveryAddress: "福建福州",
    publisherName: "福建采购商 (1955)",
    publisherPhone: "13812341955",
    publishTime: "6 分钟前",
    type: "purchase",
  },
  {
    id: "2",
    productName: "苹果 红富士",
    quantity: 2000,
    unit: "斤",
    description: "电商勿扰，代购勿扰。欢迎产品果农，能提供样品优先联系",
    sourceLocation: "全国",
    deliveryAddress: "河南省信阳市",
    publisherName: "河南采购商 (3037)",
    publisherPhone: "13956783037",
    publishTime: "9 小时前",
    type: "purchase",
  },
  {
    id: "3",
    productName: "大米 东北稻花香",
    quantity: 5,
    unit: "吨",
    price: 3.5,
    description:
      "长期采购优质东北稻花香大米，要求新米，颗粒饱满，无杂质，适合商超供应。",
    sourceLocation: "黑龙江",
    deliveryAddress: "北京市朝阳区",
    publisherName: "北京采购商 (8888)",
    publisherPhone: "13512348888",
    publishTime: "1 天前",
    type: "purchase",
  },
];

const PurchaseHallPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { orders } = useSelector((state: RootState) => state.order);
  const { user } = useSelector((state: RootState) => state.user);
  const pageLayoutRef = useRef<PageLayoutRef>(null);

  // 从路由参数判断是否从个人中心进入（我的采购）
  const [isMyPurchase, setIsMyPurchase] = useState(false);

  const [ordersState, setOrdersState] = useState<Order[]>(mockOrders);
  const [searchValue, setSearchValue] = useState("");
  const [showContactDialog, setShowContactDialog] = useState(false);
  const [currentPhone, setCurrentPhone] = useState("");
  const [currentPublisher, setCurrentPublisher] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [currentDeleteId, setCurrentDeleteId] = useState<string | null>(null);
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  useEffect(() => {
    // 判断是否从个人中心进入
    const from = router.params?.from;
    setIsMyPurchase(from === "profile");
  }, [router.params]);

  // 筛选订单：如果从个人中心进入，只显示当前用户的订单
  const displayOrders = isMyPurchase
    ? ordersState.filter(
        (order) =>
          order.type === "purchase" && order.publisherPhone === user.phone,
      )
    : ordersState.filter((order) => order.type === "purchase");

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

  const handleDelete = (orderId: string) => {
    setCurrentDeleteId(orderId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (currentDeleteId && user.phone) {
      dispatch(
        deleteOrderByUser({ orderId: currentDeleteId, phone: user.phone }),
      );
      setOrdersState((prev) => prev.filter((o) => o.id !== currentDeleteId));
      pageLayoutRef.current?.showSucMsg("删除成功");
    }
    setShowDeleteDialog(false);
    setCurrentDeleteId(null);
  };

  const handleEdit = (order: Order) => {
    setEditingOrder(order);
    setShowEditPopup(true);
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

  // 过滤订单
  const filteredOrders = displayOrders.filter(
    (order) =>
      order.productName.toLowerCase().includes(searchValue.toLowerCase()) ||
      order.deliveryAddress.includes(searchValue),
  );

  return (
    <PageLayout
      ref={pageLayoutRef}
      title={isMyPurchase ? "我的采购" : "采购大厅"}
    >
      <View className="purchase-hall-container">
        {/* 搜索框 */}
        {!isMyPurchase && (
          <View className="search-section">
            <SearchBar
              placeholder="搜索农产品名称、收货地"
              value={searchValue}
              onChange={(val) => setSearchValue(val)}
              onSearch={(val) => setSearchValue(val)}
              shape="round"
            />
          </View>
        )}

        {/* 订单列表 */}
        <View className="order-list">
          {filteredOrders.length === 0 ? (
            <View className="empty-state">
              <Text>暂无订单</Text>
            </View>
          ) : (
            filteredOrders.map((order) => (
              <View key={order.id} className="order-item">
                {/* 头部：产品名称和发布时间 */}
                <View className="order-header">
                  <Text className="product-name">{order.productName}</Text>
                  <Text className="publish-time">{order.publishTime}</Text>
                </View>

                {/* 数量 */}
                <View className="order-quantity">
                  <Text className="quantity-text">
                    {order.quantity}
                    {order.unit}
                  </Text>
                  {order.price && (
                    <View className="price-tag">
                      <Text>期望价：¥{order.price}/斤</Text>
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
                  {isMyPurchase ? (
                    // 我的采购页面：显示删除和编辑按钮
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
                        type="primary"
                        size="small"
                        className="action-btn"
                        onClick={() => handleEdit(order)}
                      >
                        编辑
                      </Button>
                    </View>
                  ) : (
                    // 采购大厅：显示采购商信息和联系按钮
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
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </View>

      {/* 发布按钮 */}
      {!isMyPurchase && (
        <HoverButton>
          <HoverButton.Item icon={<Plus />} onClick={handlePublish}>
            发布采购
          </HoverButton.Item>
        </HoverButton>
      )}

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

      {/* 删除确认弹窗 */}
      <Dialog
        visible={showDeleteDialog}
        title="确认删除"
        content="确定要删除这条采购订单吗？"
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
        onClose={() => setShowEditPopup(false)}
      >
        <View className="edit-popup">
          <View className="popup-title">编辑订单</View>
          {editingOrder && (
            <>
              <View className="edit-item">
                <Text>产品名称：</Text>
                <Input
                  placeholder="请输入产品名称"
                  value={editingOrder.productName}
                />
              </View>
              <View className="edit-item">
                <Text>数量：</Text>
                <Input
                  placeholder="请输入数量"
                  value={String(editingOrder.quantity)}
                />
              </View>
              <View className="edit-item">
                <Text>收货地址：</Text>
                <Input
                  placeholder="请输入收货地址"
                  value={editingOrder.deliveryAddress}
                />
              </View>
              <View className="edit-item">
                <Text>订单信息：</Text>
                <Input
                  placeholder="请输入订单信息"
                  value={editingOrder.description}
                />
              </View>
              <View className="edit-item">
                <Text>期望货源地：</Text>
                <Input
                  placeholder="请输入期望货源地"
                  value={editingOrder.sourceLocation}
                />
              </View>
              <Button
                type="primary"
                size="large"
                className="submit-btn"
                onClick={() => {
                  pageLayoutRef.current?.showSucMsg("修改成功");
                  setShowEditPopup(false);
                }}
              >
                保存修改
              </Button>
            </>
          )}
        </View>
      </Popup>
    </PageLayout>
  );
};

export default PurchaseHallPage;
