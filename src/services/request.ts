import Taro from "@tarojs/taro";

// 基础 API 地址（开发环境）
const BASE_URL = "http://127.0.0.1:3000";

interface RequestOptions {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: any;
  header?: any;
}

/**
 * 封装的 request 请求
 * @param options 请求配置
 * @returns Promise<T>
 */
export function request<T = any>(options: RequestOptions): Promise<T> {
  const { url, method = "GET", data, header = {} } = options;

  // 判断是否是外部 API（http 开头）
  const isExternalUrl = url.startsWith("http");
  const finalUrl = isExternalUrl ? url : `${BASE_URL}${url}`;

  return new Promise((resolve, reject) => {
    Taro.request({
      url: finalUrl,
      method,
      data,
      header: {
        "Content-Type": "application/json",
        ...header,
      },
      success: (res) => {
        // 后端返回结构：{ code: number, data: any, message: string, timestamp: string }
        const responseData = res.data;

        // 直接判断业务状态码
        if (responseData?.code === 200) {
          // 业务成功，返回 data 字段
          resolve(responseData.data);
        } else {
          // 业务错误，拒绝 Promise
          const errorMsg = responseData?.message || "业务错误";
          console.error("业务错误:", errorMsg);
          reject(new Error(errorMsg));
        }
      },
      fail: (err) => {
        console.error("网络错误:", err);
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
