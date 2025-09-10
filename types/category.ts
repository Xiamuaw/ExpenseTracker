/**
 * 分类类型定义
 */

import { BillType } from './bill';

// 使用与BillType一致的枚举值
export type CategoryType = BillType;

// 分类接口
export interface Category {
  id: number;           // 分类ID
  name: string;         // 分类名称
  type: CategoryType;   // 分类类型（收入/支出）
  icon?: string;        // 图标（可选）
  budget?: number;      // 预算金额（可选，仅支出分类）
}

// 分类树结构（用于多级分类）
export interface CategoryTree {
  id: number;
  name: string;
  type: CategoryType;
  children: CategoryTree[];
}

// 分类统计信息
export interface CategorySummary {
  categoryId: number;
  categoryName: string;
  totalAmount: number;
  budget?: number;
  percentage?: number;
}
