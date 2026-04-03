import { get, post, put, del } from "../request";

/**
 * 发布订单
 * POST /order/publish
 */
export function publishOrder(params: any) {
  return post("/order/publish", params);
}

/**
 * 查询订单列表
 */
export function getOrderList(params?: {
  type?: string;
  publisherPhone?: string;
  productName?: string;
}) {
  return get("/order/list", params);
}

/**
 * 查询订单详情
 * GET /order/:id
 */
export function getOrderDetail(id: number) {
  return get(`/order/${id}`);
}

/**
 * 更新订单
 * PUT /order/:id
 */
export function updateOrder(id: number, params: any) {
  return put(`/order/${id}`, params);
}

/**
 * 删除订单
 * DELETE /order/:id
 */
export function deleteOrder(id: number) {
  return del(`/order/${id}`);
}

export default {
  publishOrder,
  getOrderList,
  getOrderDetail,
  updateOrder,
  deleteOrder,
};
