import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 定义tabbar状态的初始值
interface TabState {
  activeTab: number;
}

const initialState: TabState = {
  activeTab: 0,
};

// 创建tabSlice
export const tabSlice = createSlice({
  name: 'tab',
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<number>) => {
      state.activeTab = action.payload;
    },
  },
});

// 导出actions
export const { setActiveTab } = tabSlice.actions;

// 导出reducer
export default tabSlice.reducer;