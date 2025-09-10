/**
 * 应用通用类型定义
 */

import { BudgetAlertSetting } from "./budget";

// 应用配置
export interface AppConfig {
  theme: 'light' | 'dark';   // 主题模式
  currency: string;          // 货币单位
  firstDayOfWeek: 0 | 1;     // 一周的第一天（0=周日, 1=周一）
  budgetAlertSettings: BudgetAlertSetting; // 预算预警设置
}

// 应用状态
export interface AppState {
  isLoading: boolean;        // 加载状态
  error: string | null;      // 错误信息
  currentMonth: string;      // 当前月份（YYYY-MM）
}

// API响应格式
export interface ApiResponse<T = any> {
  success: boolean;           // 请求是否成功
  data?: T;                   // 响应数据
  message?: string;           // 消息（错误时为错误信息）
  code?: number;              // 状态码
}

// 分页响应格式
export interface PaginatedResponse<T> {
  items: T[];                 // 数据列表
  total: number;              // 总记录数
  page: number;               // 当前页码
  pageSize: number;           // 每页条数
  totalPages: number;         // 总页数
}