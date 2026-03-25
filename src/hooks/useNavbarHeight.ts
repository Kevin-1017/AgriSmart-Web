import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';

export const useNavbarHeight = () => {
  const [statusBarHeight, setStatusBarHeight] = useState(0);
  const [navHeight, setNavHeight] = useState(0);

  useEffect(() => {
    // 获取胶囊按钮信息以计算导航栏高度（适配不同手机）
    const capsule = Taro.getMenuButtonBoundingClientRect();
    const windowInfo = Taro.getSystemInfoSync();
    const statusBarH = windowInfo.statusBarHeight ?? 0;
    if (capsule) {
      // 计算逻辑：状态栏 + 胶囊上下间距 + 胶囊高度
      const navH = statusBarH + (capsule.top - statusBarH) * 2 + capsule.height;
      setStatusBarHeight(statusBarH);
      setNavHeight(navH);
    }
  }, []);

  return { statusBarHeight, navHeight };
};
