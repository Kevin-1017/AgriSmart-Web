import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getStorage, setStorage } from '@/services/storage';

const STORAGE_KEY_ORDERS = 'order_list';

export interface Order {
  id: string;
  productName: string;      // 农产品名称
  quantity: number;         // 数量
  unit: string;             // 单位（吨/斤）
  price?: number;           // 单价（供应订单有，采购订单无）
  description: string;      // 订单信息
  sourceLocation: string;   // 期望货源地
  deliveryAddress: string;  // 收货地址（采购）/发货地址（供应）
  publisherName: string;    // 发布商名字
  publisherPhone: string;   // 发布商电话
  publishTime: string;      // 发布时间
  type: 'purchase' | 'supply';
}

const initialState: {
  orders: Order[];
} = {
  orders: [],
};

// 同步订单到 Storage（不等待）
const syncOrdersToStorage = (orders: Order[]) => {
  setStorage(STORAGE_KEY_ORDERS, orders).catch(console.error);
};

// 从 Storage 加载订单
export const loadOrdersFromStorage = async (): Promise<Order[]> => {
  const orders = await getStorage<Order[]>(STORAGE_KEY_ORDERS);
  return orders || [];
};

export const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    setOrders: (state, action: PayloadAction<Order[]>) => {
      state.orders = action.payload;
      syncOrdersToStorage(action.payload);
    },
    addOrder: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload);
      syncOrdersToStorage(state.orders);
    },
    deleteOrder: (state, action: PayloadAction<string>) => {
      state.orders = state.orders.filter(order => order.id !== action.payload);
      syncOrdersToStorage(state.orders);
    },
    deleteOrderByUser: (state, action: PayloadAction<{orderId: string; phone: string}>) => {
      // 删除订单（校验手机号确保是用户自己的订单）
      state.orders = state.orders.filter(order => {
        if (order.id !== action.payload.orderId) return true;
        if (order.publisherPhone !== action.payload.phone) {
          console.warn('尝试删除他人的订单');
          return true; // 不是自己的订单，不删除
        }
        return false;
      });
      syncOrdersToStorage(state.orders);
    },
  },
});

export const { setOrders, addOrder, deleteOrder, deleteOrderByUser } = orderSlice.actions;
export default orderSlice.reducer;
