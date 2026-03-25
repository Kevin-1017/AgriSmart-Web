import { configureStore } from '@reduxjs/toolkit';
import tabReducer, { setActiveTab } from './tabSlice';
import userReducer, { setUser, loadUserFromStorage } from './userSlice';
import orderReducer, { setOrders, loadOrdersFromStorage } from './orderSlice';

export const store = configureStore({
  reducer: {
    tab: tabReducer,
    user: userReducer,
    order: orderReducer,
  },
});

// 为 RootState 和 AppDispatch 类型做导出，用于在组件中使用
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// 导出 actions 和工具函数
export { setActiveTab, setUser, setOrders, loadUserFromStorage, loadOrdersFromStorage };

export default store;