// store/billStore.ts
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { initDatabase } from '@/database/db';
import { 
  createBill as repoCreateBill, 
  getBillsByDate as repoGetBillsByDate, 
  getMonthlyBills as repoGetMonthlyBills,
  updateBill as repoUpdateBill,
  deleteBill as repoDeleteBill
} from '@/database/billRepository';
import { useAppStore } from '@/store/appStore';
import { useCategoryStore } from '@/store/categoryStore';
import type { Bill } from '@/types/bill';
import { BillType } from '@/types/bill';
import { calculateMonthlySummary, aggregateDailyData } from '@/utils/calculations';

export const useBillStore = defineStore('bills', () => {
  const appStore = useAppStore();
  const categoryStore = useCategoryStore();
  
  // 数据库实例
  const db = ref<any>(null);
  
  // 当前日期账单列表
  const dailyBills = ref<Bill[]>([]);
  
  // 月度账单数据缓存
  const monthlyBillsCache = ref<Record<string, Bill[]>>({});
  
  // 编辑中的账单数据
  const editingBill = ref<Bill | null>(null);
  
  // 月度汇总数据
  const monthlySummary = ref<{
    totalIncome: number;
    totalExpense: number;
    netBalance: number;
  } | null>(null);
  
  // 当前月份预算
  const monthlyBudget = ref<number>(0);
  
  // 预算预警信息
  const budgetWarning = ref<string | null>(null);
  
  // 按日期聚合的每日数据
  const dailyAggregatedData = computed(() => {
    if (!appStore.currentMonth || !monthlyBillsCache.value[appStore.currentMonth]) {
      return {};
    }
    return aggregateDailyData(monthlyBillsCache.value[appStore.currentMonth]);
  });
  
  // 收入分类列表
  const incomeCategories = computed(() => {
    return categoryStore.categories.filter(c => c.type === 'INCOME');
  });
  
  // 支出分类列表
  const expenseCategories = computed(() => {
    return categoryStore.categories.filter(c => c.type === 'EXPENSE');
  });
  
  // 获取所有分类（从categoryStore获取）
  const getAllCategories = async () => {
    return await categoryStore.getAllCategories();
  };

  // 初始化数据库
  const initializeDatabase = async () => {
    try {
      db.value = await initDatabase();
    } catch (err) {
      console.error('Failed to initialize database', err);
    }
  };
  
  // 加载月度数据
  const loadMonthlyData = async (month: string = appStore.currentMonth) => {
    if (!db.value) await initializeDatabase();
    
    // 如果数据已缓存，直接使用缓存
    if (monthlyBillsCache.value[month]) {
      dailyBills.value = [];
      monthlySummary.value = calculateMonthlySummary(monthlyBillsCache.value[month], month);
      return;
    }
    
    try {
      const bills = await repoGetMonthlyBills(db.value, month);
      monthlyBillsCache.value[month] = bills;
      dailyBills.value = [];
      monthlySummary.value = calculateMonthlySummary(bills, month);
      
      // 获取月度预算
      monthlyBudget.value = await categoryStore.getCurrentBudget();
      
      // 处理预算预警
      if (monthlySummary.value) {
        budgetWarning.value = appStore.processBudgetWarning(
          monthlySummary.value.totalExpense,
          monthlyBudget.value
        );
      }
    } catch (err) {
      console.error('Failed to load monthly data', err);
    }
  };
  
  // 加载指定日期账单
  const loadDateBills = async (date: string) => {
    if (!db.value) await initializeDatabase();
    
    try {
      const bills = await repoGetBillsByDate(db.value, date);
      dailyBills.value = bills;
    } catch (err) {
      console.error('Failed to load date bills', err);
    }
  };
  
  // 保存账单数据
  const saveBillData = async (bill: Bill) => {
    if (!db.value) await initializeDatabase();
    
    try {
      if (bill.id) {
        await repoUpdateBill(db.value, bill);
      } else {
        const newId = await repoCreateBill(db.value, bill);
        bill.id = newId;
      }
      
      // 更新缓存
      const month = bill.date.substring(0, 7);
      if (monthlyBillsCache.value[month]) {
        const index = monthlyBillsCache.value[month].findIndex(b => b.id === bill.id);
        if (index !== -1) {
          monthlyBillsCache.value[month][index] = bill;
        } else {
          monthlyBillsCache.value[month].push(bill);
        }
      }
      
      // 重新计算汇总
      if (monthlyBillsCache.value[month]) {
        monthlySummary.value = calculateMonthlySummary(monthlyBillsCache.value[month], month);
        
        // 更新预算预警
        if (monthlySummary.value) {
          budgetWarning.value = appStore.processBudgetWarning(
            monthlySummary.value.totalExpense,
            monthlyBudget.value
          );
        }
      }
      
      return true;
    } catch (err) {
      console.error('Failed to save bill data', err);
      return false;
    }
  };
  
  // 删除账单记录
  const deleteBillRecord = async (id: number) => {
    if (!db.value) await initializeDatabase();
    
    try {
      await repoDeleteBill(db.value, id);
      
      // 更新缓存
      for (const month in monthlyBillsCache.value) {
        monthlyBillsCache.value[month] = monthlyBillsCache.value[month].filter(bill => bill.id !== id);
      }
      
      // 重新计算汇总
      const currentMonth = appStore.currentMonth;
      if (monthlyBillsCache.value[currentMonth]) {
        monthlySummary.value = calculateMonthlySummary(monthlyBillsCache.value[currentMonth], currentMonth);
        
        // 更新预算预警
        if (monthlySummary.value) {
          budgetWarning.value = appStore.processBudgetWarning(
            monthlySummary.value.totalExpense,
            monthlyBudget.value
          );
        }
      }
      
      return true;
    } catch (err) {
      console.error('Failed to delete bill', err);
      return false;
    }
  };
  
  // 设置编辑中的账单
  const setEditingBill = (bill: Bill | null) => {
    editingBill.value = bill;
  };
  
  // 获取指定月份的账单
  const getBillsForMonth = (month: string): Bill[] => {
    return monthlyBillsCache.value[month] || [];
  };
  
  // 计算每日收支总额
  const dailyTotal = computed(() => {
    return dailyBills.value.reduce((sum, bill) => {
      if (bill.type === BillType.INCOME) return sum + bill.amount;
      if (bill.type === BillType.EXPENSE) return sum - bill.amount;
      return sum;
    }, 0);
  });
  
  return {
    dailyBills,
    monthlyBillsCache,
    monthlySummary,
    monthlyBudget,
    budgetWarning,
    editingBill,
    dailyAggregatedData,
    incomeCategories,
    expenseCategories,
    loadMonthlyData,
    loadDateBills,
    saveBillData,
    deleteBillRecord,
    setEditingBill,
    getBillsForMonth,
    getAllCategories,
    dailyTotal
  };
});