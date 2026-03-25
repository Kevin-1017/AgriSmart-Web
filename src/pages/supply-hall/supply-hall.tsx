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
import { Plus } from "@nutui/icons-react-taro";
import Taro, { useRouter } from "@tarojs/taro";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import { deleteOrderByUser } from "@/store/orderSlice";
import type { Order } from "@/store/orderSlice";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
import "./supply-hall.scss";

// 模拟供应订单数据
const mockOrders: Order[] = [
  {
    id: "s1",
    productName: "有机茶籽",
    quantity: 5,
    unit: "吨",
    price: 4.2,
    description:
      "自家种植有机茶籽，现摘现晒，含油率高，适合榨油坊采购，大量从优。",
    sourceLocation: "福建省福州市",
    deliveryAddress: "福建省福州市闽侯县",
    publisherName: "福州农户 (2288)",
    publisherPhone: "13612342288",
    publishTime: "10 分钟前",
    type: "supply",
  },
  {
    id: "s2",
    productName: "红富士苹果",
    quantity: 3000,
    unit: "斤",
    price: 2.8,
    description: "山东烟台红富士，果大皮薄，甜度高，产地直供，支持一件代发。",
    sourceLocation: "山东省烟台市",
    deliveryAddress: "全国包邮",
    publisherName: "烟台果农 (6688)",
    publisherPhone: "13756786688",
    publishTime: "2 小时前",
    type: "supply",
  },
  {
    id: "s3",
    productName: "东北稻花香大米",
    quantity: 10,
    unit: "吨",
    price: 4.5,
    description:
      "黑龙江五常产地直供，新米上市，颗粒饱满，香味浓郁，适合商超、企业采购。",
    sourceLocation: "黑龙江省五常市",
    deliveryAddress: "全国发货",
    publisherName: "五常米农 (9988)",
    publisherPhone: "13898769988",
    publishTime: "1 天前",
    type: "supply",
  },
];

const SupplyHallPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { orders } = useSelector((state: RootState) => state.order);
  const { user } = useSelector((state: RootState) => state.user);
  const pageLayoutRef = useRef<PageLayoutRef>(null);

  // 从路由参数判断是否从个人中心进入（我的供应）
  const [isMySupply, setIsMySupply] = useState(false);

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
    setIsMySupply(from === "profile");
  }, [router.params]);

  // 筛选订单：如果从个人中心进入，只显示当前用户的订单
  const displayOrders = isMySupply
    ? ordersState.filter(
        (order) =>
          order.type === "supply" && order.publisherPhone === user.phone,
      )
    : ordersState.filter((order) => order.type === "supply");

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
    // 跳转到发布页面（供应类型）
    Taro.navigateTo({ url: "/pages/publish/publish?type=supply" });
  };

  // 过滤订单
  const filteredOrders = displayOrders.filter(
    (order) =>
      order.productName.toLowerCase().includes(searchValue.toLowerCase()) ||
      order.sourceLocation.includes(searchValue),
  );

  return (
    <PageLayout
      ref={pageLayoutRef}
      title={isMySupply ? "我的供应" : "供应大厅"}
    >
      <View className="supply-hall-container">
        {/* 搜索框 */}
        {!isMySupply && (
          <View className="search-section">
            <SearchBar
              placeholder="搜索农产品名称、货源地"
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

                {/* 数量和价格 */}
                <View className="order-quantity">
                  <Text className="quantity-text">
                    {order.quantity}
                    {order.unit}
                  </Text>
                  {order.price && (
                    <View className="price-tag">
                      <Text>¥{order.price}/斤</Text>
                    </View>
                  )}
                </View>

                {/* 订单信息 */}
                <View className="order-description">
                  <Text>{order.description}</Text>
                </View>

                {/* 货源地 */}
                <View className="order-info-row">
                  <Text className="info-label">货源地：</Text>
                  <Text className="info-value">{order.sourceLocation}</Text>
                </View>

                {/* 发货地址 */}
                <View className="order-info-row">
                  <Text className="info-label">发货地址：</Text>
                  <Text className="info-value">{order.deliveryAddress}</Text>
                </View>

                {/* 底部：按钮区域 */}
                <View className="order-footer">
                  {isMySupply ? (
                    // 我的供应页面：显示删除和编辑按钮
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
                    // 供应大厅：显示供应商信息和联系按钮
                    <View className="hall-footer">
                      <View className="publisher-info">
                        <Text>{order.publisherName}</Text>
                        <Text className="verified-tag">产地认证</Text>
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

      {/* 发布按钮（仅供应大厅显示） */}
      {!isMySupply && (
        <HoverButton>
          <HoverButton.Item icon={<Plus />} onClick={handlePublish}>
            发布供应
          </HoverButton.Item>
        </HoverButton>
      )}

      {/* 联系弹窗 */}
      <Dialog
        visible={showContactDialog}
        title="供应商联系方式"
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
        content="确定要删除这条供应订单吗？"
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
                <Text>价格：</Text>
                <Input
                  placeholder="请输入价格"
                  value={editingOrder.price ? String(editingOrder.price) : ""}
                />
              </View>
              <View className="edit-item">
                <Text>发货地址：</Text>
                <Input
                  placeholder="请输入发货地址"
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
                <Text>货源地：</Text>
                <Input
                  placeholder="请输入货源地"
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

export default SupplyHallPage;
