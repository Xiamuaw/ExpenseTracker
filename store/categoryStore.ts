import { defineStore } from 'pinia';
import { ref } from 'vue';
import { 
  getAllCategories as repoGetAllCategories,
  getBudgetByMonth, 
  saveBudgetSettings as repoSaveBudgetSettings,
  updateCategories as repoUpdateCategories
} from '@/database/categoryRepository';
import { useAppStore } from './appStore';
import type { Category } from '@/types/category';

export const useCategoryStore = defineStore('categories', () => {
  const appStore = useAppStore();
  const monthlyBudget = ref<number>(0);
  const categories = ref<Category[]>([]);
  
  // 保存预算设置
  const saveBudgetSettings = async (month: string, amount: number) => {
    try {
      await repoSaveBudgetSettings(month, amount);
      
      // 如果保存的是当前月份的预算，更新状态
      if (month === appStore.currentMonth) {
        monthlyBudget.value = amount;
      }
      
      return true;
    } catch (err) {
      console.error('保存预算设置失败', err);
      return false;
    }
  };
  
  // 获取当前月份预算
  const getCurrentBudget = async () => {
    try {
      monthlyBudget.value = await getBudgetByMonth(appStore.currentMonth);
      return monthlyBudget.value;
    } catch (err) {
      console.error('获取预算失败', err);
      return 0;
    }
  };
  
  // 获取所有分类
  const getAllCategories = async () => {
    try {
      categories.value = await repoGetAllCategories();
      return categories.value;
    } catch (err) {
      console.error('获取分类失败', err);
      return [];
    }
  };
  
  // 更新分类
  const updateCategories = async (newCategories: Category[]) => {
    try {
      await repoUpdateCategories(newCategories);
      
      // 更新本地状态
      categories.value = newCategories;
      
      return true;
    } catch (err) {
      console.error('更新分类失败', err);
      return false;
    }
  };
  
  return {
    monthlyBudget,
    categories,
    saveBudgetSettings,
    getCurrentBudget,
    getAllCategories,
    updateCategories
  };
});