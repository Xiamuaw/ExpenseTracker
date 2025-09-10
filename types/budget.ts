/**
 * 预算类型定义
 */

// 预算预警级别枚举
export enum WarningLevel {
  NORMAL = 'NORMAL',     // 正常
  WARNING = 'WARNING',   // 警告
  DANGER = 'DANGER'      // 危险
}

// 预算接口
export interface Budget {
  id?: number;           // 预算ID（可选）
  month: string;         // 月份（YYYY-MM）
  amount: number;        // 预算金额
  warning_level: WarningLevel; // 预警级别
}

// 预算统计信息
export interface BudgetSummary {
  month: string;
  budgetAmount: number;
  actualExpense: number;
  remaining: number;
  percentage: number;
  warningLevel: WarningLevel;
}

// 预算预警设置
export interface BudgetAlertSetting {
  warningThreshold: number;   // 警告阈值（百分比）
  dangerThreshold: number;    // 危险阈值（百分比）
}