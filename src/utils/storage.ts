import Taro from "@tarojs/taro";
/**
 * 微信小程序 Storage 存储工具封装
 */

/**
 * 设置存储
 */
export const setStorage = async <T>(key: string, value: T): Promise<void> => {
  try {
    await Taro.setStorage({
      key,
      data: value,
    });
  } catch (error) {
    console.error("setStorage error:", error);
    throw error;
  }
};

/**
 * 获取存储
 */
export const getStorage = async <T>(key: string): Promise<T | null> => {
  try {
    const res = await Taro.getStorage({ key });
    return res.data as T;
  } catch (error) {
    // 不存在时返回 null
    return null;
  }
};

/**
 * 移除存储
 */
export const removeStorage = async (key: string): Promise<void> => {
  try {
    await Taro.removeStorage({ key });
  } catch (error) {
    console.error("removeStorage error:", error);
    throw error;
  }
};

/**
 * 清空所有存储
 */
export const clearStorage = async (): Promise<void> => {
  try {
    await Taro.clearStorage();
  } catch (error) {
    console.error("clearStorage error:", error);
    throw error;
  }
};
