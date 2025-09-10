// types/bill.ts
/**
 * 账单类型定义
 */

// 账单类型枚举
export enum BillType {
  INCOME = 'INCOME', // 收入
  EXPENSE = 'EXPENSE' // 支出
}

// 支付方式枚举
export enum PaymentMethod {
  CASH = 'CASH',       // 现金
  CARD = 'CARD',       // 银行卡
  ALIPAY = 'ALIPAY',   // 支付宝
  WECHAT = 'WECHAT',   // 微信支付
  OTHER = 'OTHER'      // 其他
}

// 账单接口
export interface Bill {
  id?: number;               // 账单ID（可选，新建时可能没有）
  type: BillType;            // 账单类型（收入/支出）
  amount: number;            // 金额
  date: string;              // 日期（YYYY-MM-DD）
  category_id: number;       // 分类ID
  description?: string;      // 描述（可选）
  payment_method?: PaymentMethod; // 支付方式（可选）
  created_at?: string;       // 创建时间（可选，由数据库生成）
}

// 账单分类统计
export interface BillCategorySummary {
  category_id: number;
  category_name: string;
  total_amount: number;
  percentage: number;
}

// 账单分页查询参数
export interface BillQueryParams {
  startDate?: string;       // 开始日期
  endDate?: string;         // 结束日期
  type?: BillType;          // 账单类型
  categoryId?: number;      // 分类ID
  page?: number;            // 页码
  pageSize?: number;        // 每页条数
}