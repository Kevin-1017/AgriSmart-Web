import { configureStore } from '@reduxjs/toolkit';
import tabReducer from './tabSlice';

export const store = configureStore({
  reducer: {
    tab: tabReducer,
  },
});

// 为 RootState 和 AppDispatch 类型做导出，用于在组件中使用
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;