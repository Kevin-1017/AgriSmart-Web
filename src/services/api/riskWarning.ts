import { get, post } from "../request";

// 风险预警数据类型
export interface RiskWarning {
  id: number;
  icon: string;
  title: string;
  content: string;
  time: string;
}

// 风险预警 API 参数
export interface RiskWarningParams {
  city: string;
  district: string;
  lat: number;
  lon: number;
}

/**
 * 获取风险预警列表
 */
export function getRiskWarning(params: RiskWarningParams) {
  return get<RiskWarning[]>("/risk-warning/get", params);
}

export default {
  getRiskWarning,
};
