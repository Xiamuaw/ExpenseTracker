import type { Bill } from '@/types/bill';

/**
 * 计算当日收支总额
 * @param bills - 账单数组
 * @param date - 目标日期
 * @returns 当日收支总额
 */
export const calculateDailyTotal = (bills: Bill[], date: string): number => {
  const dailyBills = bills.filter(bill => bill.date === date);
  return dailyBills.reduce((sum, bill) => {
    if (bill.type === 'INCOME') return sum + bill.amount;
    if (bill.type === 'EXPENSE') return sum - bill.amount;
    return sum;
  }, 0);
};

/**
 * 计算月度汇总数据
 * @param bills - 账单数组
 * @param month - 目标月份 (YYYY-MM)
 * @returns 月度汇总数据
 */
export const calculateMonthlySummary = (bills: Bill[], month: string): { 
  totalIncome: number, 
  totalExpense: number, 
  netBalance: number 
} => {
  const monthlyBills = bills.filter(bill => bill.date.startsWith(month));
  
  const summary = monthlyBills.reduce((acc, bill) => {
    if (bill.type === 'INCOME') {
      acc.totalIncome += bill.amount;
    } else if (bill.type === 'EXPENSE') {
      acc.totalExpense += bill.amount;
    }
    return acc;
  }, { totalIncome: 0, totalExpense: 0 });
  
  return {
    ...summary,
    netBalance: summary.totalIncome - summary.totalExpense
  };
};

/**
 * 检查是否超预算
 * @param currentExpense - 当前支出
 * @param budget - 预算金额
 * @param threshold - 预警阈值 (百分比)
 * @returns 是否超预算
 */
export const checkBudgetExceed = (
  currentExpense: number, 
  budget: number, 
  threshold: number = 80
): boolean => {
  if (budget <= 0) return false;
  return (currentExpense / budget) >= (threshold / 100);
};

/**
 * 聚合每日数据
 * @param bills - 账单数组
 * @returns 按日期聚合的数据
 */
export const aggregateDailyData = (bills: Bill[]): Record<string, { 
  income: number, 
  expense: number 
}> => {
  return bills.reduce((acc, bill) => {
    const date = bill.date;
    if (!acc[date]) {
      acc[date] = { income: 0, expense: 0 };
    }
    
    if (bill.type === 'INCOME') {
      acc[date].income += bill.amount;
    } else if (bill.type === 'EXPENSE') {
      acc[date].expense += bill.amount;
    }
    
    return acc;
  }, {} as Record<string, { income: number, expense: number }>);
};

/**
 * 计算收支平衡
 * @param income - 总收入
 * @param expense - 总支出
 * @returns 收支平衡结果
 */
export const calculateBalance = (income: number, expense: number): number => {
  return income - expense;
};