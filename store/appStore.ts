import { defineStore } from 'pinia';
import { ref } from 'vue';
import { getCurrentMonth } from '@/utils/dateUtils';

/**
 * 应用全局状态管理
 */
export const useAppStore = defineStore('app', () => {
  // 当前月份状态
  const currentMonth = ref<string>(getCurrentMonth());
  
  // 全局加载状态
  const isLoading = ref<boolean>(false);
  
  // 错误信息
  const error = ref<string | null>(null);
  
  // 设置当前月份
  const setCurrentMonth = (month: string) => {
    currentMonth.value = month;
  };
  
  // 设置加载状态
  const setLoading = (loading: boolean) => {
    isLoading.value = loading;
  };
  
  // 设置错误信息
  const setError = (message: string | null) => {
    error.value = message;
  };
  
  // 清除错误信息
  const clearError = () => {
    error.value = null;
  };
  
  // 处理预算预警逻辑
  const processBudgetWarning = (
    currentExpense: number, 
    budget: number, 
    threshold: number = 80
  ): string | null => {
    if (budget <= 0) return null;
    
    const percentage = (currentExpense / budget) * 100;
    
    if (percentage >= threshold) {
      return `警告：您已使用${Math.round(percentage)}%的预算`;
    } else if (percentage >= threshold - 20) {
      return `提示：您已使用${Math.round(percentage)}%的预算`;
    }
    
    return null;
  };
  
  // 显示数据加载状态
  const showDataLoading = (message: string) => {
    isLoading.value = true;
    error.value = null;
    console.log(message);
  };
  
  // 隐藏数据加载状态
  const hideDataLoading = () => {
    isLoading.value = false;
  };
  
  return {
    currentMonth,
    isLoading,
    error,
    setCurrentMonth,
    setLoading,
    setError,
    clearError,
    processBudgetWarning,
    showDataLoading,
    hideDataLoading
  };
});