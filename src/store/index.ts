import { configureStore } from "@reduxjs/toolkit";
import tabReducer from "./tabSlice";
import userReducer from "./userSlice";

export const store = configureStore({
  reducer: {
    tab: tabReducer,
    user: userReducer,
  },
});

// 为 RootState 和 AppDispatch 类型做导出，用于在组件中使用
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
