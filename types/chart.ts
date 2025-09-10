/**
 * 图表数据类型定义
 */

// 图表类型
export enum ChartType {
  LINE = 'line',        // 折线图
  BAR = 'bar',          // 柱状图
  PIE = 'pie',          // 饼图
  DONUT = 'donut'       // 环形图
}

// 图表数据集
export interface ChartDataset {
  label: string;        // 数据集标签
  data: number[];       // 数据值
  backgroundColor?: string | string[]; // 背景颜色
  borderColor?: string | string[];     // 边框颜色
  borderWidth?: number; // 边框宽度
}

// 图表配置
export interface ChartConfig {
  type: ChartType;      // 图表类型
  data: {
    labels: string[];   // 标签（X轴）
    datasets: ChartDataset[]; // 数据集
  };
  options?: any;        // 图表选项（可选）
}

// 图表数据点
export interface ChartDataPoint {
  x: string | number;   // X轴值
  y: number;            // Y轴值
}

// 趋势图表数据
export interface TrendChartData {
  date: string;         // 日期
  income: number;       // 收入
  expense: number;      // 支出
  net: number;          // 净收入
}