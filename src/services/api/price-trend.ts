import { get, post } from "../request";

// 价格趋势数据项
export interface PriceTrendItem {
  priceDate: string;
  price: number;
  priceChange: number | null;
  priceChangePercent: number | null;
  changeType: string;
  unit: string;
}

// 产品价格趋势响应
export interface ProductPriceTrendResponse {
  origin: PriceTrendItem[];
  wholesale: PriceTrendItem[];
}

// 价格预测建议接口响应
export interface PricePredictionResponse {
  productName: string;
  predictedPrice: string;
  confidence: string;
  trend: string;
  suggestionText: string;
  reasons: string[];
}

/**
 * 获取产品价格趋势
 * @param params 农产品关键词（精确查询）
 */
export function getPriceTrend(params: { product: string }) {
  return get<ProductPriceTrendResponse>("/agricultural-price/getPrice", params);
}

/**
 * 获取价格预测建议
 * @param productName 产品名称
 */
export function getProductSuggestion(params: { productName: string }) {
  return get<PricePredictionResponse>("/price/prediction", params);
}
