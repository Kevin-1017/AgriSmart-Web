import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import Taro from '@tarojs/taro';
import { getStorage, setStorage } from '@/services/storage';

const STORAGE_KEY_USER = 'user_info';

export interface User {
  phone: string;
  username: string;
  avatar?: string;
  isLoggedIn: boolean;
}

const initialState: User = {
  phone: '',
  username: '',
  avatar: '',
  isLoggedIn: false,
};

// 同步用户信息到 Storage（不等待）
const syncUserToStorage = (user: User) => {
  setStorage(STORAGE_KEY_USER, user).catch(console.error);
};

// 从 Storage 加载用户信息
export const loadUserFromStorage = async (): Promise<User | null> => {
  const user = await getStorage<User>(STORAGE_KEY_USER);
  return user;
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.phone = action.payload.phone;
      state.username = action.payload.username;
      state.avatar = action.payload.avatar;
      state.isLoggedIn = action.payload.isLoggedIn;
      syncUserToStorage(action.payload);
    },
    logout: (state) => {
      state.phone = '';
      state.username = '';
      state.avatar = '';
      state.isLoggedIn = false;
      Taro.removeStorage({ key: STORAGE_KEY_USER }).catch(console.error);
    },
  },
});

export const { setUser, logout } = userSlice.actions;
export default userSlice.reducer;
