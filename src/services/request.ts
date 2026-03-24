import Taro from "@tarojs/taro";

// 基础 API 地址（开发环境）
const BASE_URL = "http://127.0.0.1:3000";

// 添加拦截器 - 遵循 Taro 官方拦截器规范（必须是函数）
Taro.addInterceptor((chain) => {
  const requestParams = chain.requestParams;

  // 请求前处理：可以添加公共参数、token 等
  console.log("请求拦截:", requestParams.url, requestParams.data);

  // 从 storage 获取 token
  const token = Taro.getStorageSync("token");
  if (token) {
    if (!requestParams.header) {
      requestParams.header = {};
    }
    requestParams.header.Authorization = `Bearer ${token}`;
  }

  // 继续执行请求
  return chain.proceed(requestParams).then((response: any) => {
    // 响应成功后的处理
    if (response.statusCode === 401) {
      console.warn("登录已过期，请重新登录");
    } else if (response.statusCode === 500) {
      Taro.showToast({
        title: "服务器错误",
        icon: "none",
      });
    }
    // response.data 是后端的完整响应 { code, data, message, timestamp }
    // 直接返回 response.data，让调用方通过 response.data 获取数据
    return response.data;
  });
});

interface RequestOptions<T = any> {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: any;
  header?: any;
  showLoading?: boolean;
  loadingText?: string;
  skipInterceptor?: boolean; // 是否跳过拦截器处理
}

/**
 * 封装的 request 请求
 * @param options 请求配置
 * @returns Promise<T>
 */
export function request<T = any>(options: RequestOptions): Promise<T> {
  const {
    url,
    method = "GET",
    data,
    header = {},
    showLoading = false,
    loadingText = "加载中...",
  } = options;

  // 判断是否是外部 API（http 开头）
  const isExternalUrl = url.startsWith("http");
  const finalUrl = isExternalUrl ? url : `${BASE_URL}${url}`;

  return new Promise((resolve, reject) => {
    // 显示加载提示
    if (showLoading) {
      Taro.showLoading({
        title: loadingText,
        mask: true,
      });
    }

    Taro.request({
      url: finalUrl,
      method,
      data,
      header: {
        "Content-Type": "application/json",
        ...header,
      },
      success: (res) => {
        if (showLoading) {
          Taro.hideLoading();
        }

        // res.data 现在是后端完整响应 { code, data, message, timestamp }
        // 检查业务状态码
        if (res.statusCode === 200 && res.data?.code === 200) {
          resolve(res.data.data); // 返回后端响应中的 data 字段
        } else if (res.statusCode === 200) {
          reject(new Error(res.data?.message || "请求失败"));
        } else {
          reject(new Error(`请求失败：${res.statusCode}`));
        }
      },
      fail: (err) => {
        if (showLoading) {
          Taro.hideLoading();
        }
        console.error("请求错误:", err);
        reject(err);
      },
    });
  });
}

/**
 * GET 请求
 */
export function get<T = any>(
  url: string,
  data?: any,
  options?: Partial<RequestOptions>,
): Promise<T> {
  return request<T>({
    url,
    method: "GET",
    data,
    ...options,
  });
}

/**
 * POST 请求
 */
export function post<T = any>(
  url: string,
  data?: any,
  options?: Partial<RequestOptions>,
): Promise<T> {
  return request<T>({
    url,
    method: "POST",
    data,
    ...options,
  });
}

/**
 * PUT 请求
 */
export function put<T = any>(
  url: string,
  data?: any,
  options?: Partial<RequestOptions>,
): Promise<T> {
  return request<T>({
    url,
    method: "PUT",
    data,
    ...options,
  });
}

/**
 * DELETE 请求
 */
export function del<T = any>(
  url: string,
  data?: any,
  options?: Partial<RequestOptions>,
): Promise<T> {
  return request<T>({
    url,
    method: "DELETE",
    data,
    ...options,
  });
}

export default {
  request,
  get,
  post,
  put,
  delete: del,
};
