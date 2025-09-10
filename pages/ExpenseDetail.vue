<template>
  <view class="expense-container">
    <view class="header">
      <text class="month-title">{{ currentMonthFormatted }}</text>
      <text class="total-expense">总支出: ¥{{ totalExpense }}</text>
    </view>
    
    <view class="filters">
      <picker :value="selectedCategory" @change="handleCategoryChange" :range="categories" range-key="name">
        <view class="filter-item">
          <text>分类: {{ selectedCategoryName }}</text>
        </view>
      </picker>
      
      <picker :value="selectedPayment" @change="handlePaymentChange" :range="paymentMethods" range-key="name">
        <view class="filter-item">
          <text>支付方式: {{ selectedPaymentName }}</text>
        </view>
      </picker>
    </view>
    
    <view class="filters">
      <picker :value="sortField" @change="handleSortChange" :range="sortOptions" range-key="label">
        <view class="filter-item">
          <text>排序: {{ sortLabel }}</text>
        </view>
      </picker>
    </view>
    
    <scroll-view scroll-y class="expense-list">
      <view v-for="expense in filteredExpenses" :key="expense.id" class="expense-item">
        <view class="left">
          <text class="category">{{ getCategoryName(expense.category_id) }}</text>
          <text class="date">{{ formatDateShort(expense.date) }}</text>
          <text v-if="expense.description" class="description">{{ expense.description }}</text>
        </view>
        <view class="right">
          <text class="amount">-{{ formatCurrency(expense.amount) }}</text>
        </view>
      </view>
      
      <view v-if="filteredExpenses.length === 0" class="empty">
        <text>没有支出记录</text>
      </view>
    </scroll-view>
    
    <button @click="addNewExpense" class="add-btn">+ 添加支出</button>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted, ref } from 'vue';
import { useAppStore } from '@/store/appStore';
import { useBillStore } from '@/store/billStore';
import { useCategoryStore } from '@/store/categoryStore';
import { formatDate } from '@/utils/dateUtils';
import { Bill, BillType } from '@/types/bill';

// 定义完整的支出记录类型
type ExpenseRecord = Bill & {
  payment_method?: string;
};

export default defineComponent({
  setup() {
    const appStore = useAppStore();
    const billStore = useBillStore();
    const categoryStore = useCategoryStore();
    
    // 获取当前月份（格式化）
    const currentMonthFormatted = computed(() => {
      const [year, month] = appStore.currentMonth.split('-');
      return `${year}年${month}月`;
    });
    
    // 获取所有支出记录
    const expenses = ref<ExpenseRecord[]>([]);
    
    // 获取支出分类
    const expenseCategories = ref<{ id: number; name: string }[]>([]);
    
    // 支付方式选项
    const paymentMethods = ref([
      { id: null, name: '全部' },
      { id: 'cash', name: '现金' },
      { id: 'card', name: '银行卡' },
      { id: 'alipay', name: '支付宝' },
      { id: 'wechat', name: '微信支付' },
      { id: 'other', name: '其他' }
    ]);
    
    // 筛选条件
    const selectedCategory = ref<number | null>(null);
    const selectedPayment = ref<string | null>(null);
    const sortField = ref<'date' | 'amount'>('date');
    const sortDirection = ref<'asc' | 'desc'>('desc');
    
    // 排序选项
    const sortOptions = ref([
      { value: 'date', label: '日期 (新到旧)', direction: 'desc' },
      { value: 'date-asc', label: '日期 (旧到新)', direction: 'asc' },
      { value: 'amount', label: '金额 (高到低)', direction: 'desc' },
      { value: 'amount-asc', label: '金额 (低到高)', direction: 'asc' }
    ]);
    
    // 格式化货币
    const formatCurrency = (value: number) => {
      return value.toLocaleString('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 2
      });
    };
    
    // 格式化日期（短格式）
    const formatDateShort = (dateStr: string) => {
      const date = new Date(dateStr);
      return formatDate(date, 'MM/DD');
    };
    
    // 获取分类名称
    const getCategoryName = (categoryId: number) => {
      const category = expenseCategories.value.find(c => c.id === categoryId);
      return category ? category.name : '其他';
    };
    
    // 获取选中的分类名称
    const selectedCategoryName = computed(() => {
      if (!selectedCategory.value) return '全部';
      const category = expenseCategories.value.find(c => c.id === selectedCategory.value);
      return category ? category.name : '全部';
    });
    
    // 获取选中的支付方式名称
    const selectedPaymentName = computed(() => {
      if (!selectedPayment.value) return '全部';
      const payment = paymentMethods.value.find(p => p.id === selectedPayment.value);
      return payment ? payment.name : '全部';
    });
    
    // 获取排序标签
    const sortLabel = computed(() => {
      const option = sortOptions.value.find(opt => 
        opt.value === sortField.value || 
        opt.value === `${sortField.value}-${sortDirection.value}`
      );
      return option ? option.label : '日期 (新到旧)';
    });
    
    // 获取分类列表（用于选择器）
    const categories = computed(() => {
      return [
        { id: null, name: '全部' },
        ...expenseCategories.value
      ];
    });
    
    // 按分类筛选
    const filterByCategory = (categoryId: number | null) => {
      if (!categoryId) return expenses.value;
      return expenses.value.filter(expense => expense.category_id === categoryId);
    };
    
    // 按支付方式筛选
    const filterByPayment = (paymentId: string | null) => {
      if (!paymentId) return expenses.value;
      return expenses.value.filter(expense => expense.payment_method === paymentId);
    };
    
    // 排序支出记录
    const sortExpenseRecords = (records: ExpenseRecord[]) => {
      return [...records].sort((a, b) => {
        if (sortField.value === 'date') {
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          return sortDirection.value === 'desc' ? dateB - dateA : dateA - dateB;
        } else {
          return sortDirection.value === 'desc' ? b.amount - a.amount : a.amount - b.amount;
        }
      });
    };
    
    // 获取过滤后的支出记录
    const filteredExpenses = computed(() => {
      let result = filterByCategory(selectedCategory.value);
      result = filterByPayment(selectedPayment.value);
      result = sortExpenseRecords(result);
      return result;
    });
    
    // 获取总支出
    const totalExpense = computed(() => {
      return filteredExpenses.value.reduce((sum, expense) => sum + expense.amount, 0);
    });
    
    // 处理分类变更
    const handleCategoryChange = (e: any) => {
      const index = e.detail.value;
      selectedCategory.value = categories.value[index].id;
    };
    
    // 处理支付方式变更
    const handlePaymentChange = (e: any) => {
      const index = e.detail.value;
      selectedPayment.value = paymentMethods.value[index].id;
    };
    
    // 处理排序变更
    const handleSortChange = (e: any) => {
      const index = e.detail.value;
      const option = sortOptions.value[index];
      if (option.value.includes('-')) {
        const [field, direction] = option.value.split('-');
        sortField.value = field as 'date' | 'amount';
        sortDirection.value = direction as 'asc' | 'desc';
      } else {
        sortField.value = option.value as 'date' | 'amount';
        sortDirection.value = 'desc';
      }
    };
    
    // 添加新支出
    const addNewExpense = () => {
      uni.navigateTo({
        url: '/pages/BillDetail'
      });
    };
    
    // 加载支出数据
    onMounted(async () => {
      try {
        appStore.showDataLoading('正在加载支出数据...');
        
        // 加载月度账单
        await billStore.loadMonthlyData();
        
        // 获取支出记录
        const allBills = billStore.getBillsForMonth(appStore.currentMonth) || [];
        expenses.value = allBills.filter(bill => bill.type === BillType.EXPENSE) as ExpenseRecord[];
        
        // 获取支出分类
        const allCategories = await categoryStore.getAllCategories();
        expenseCategories.value = allCategories
          .filter(c => c.type === BillType.EXPENSE)
          .map(c => ({ id: c.id, name: c.name }));
          
      } catch (err) {
        appStore.setError('加载支出数据失败');
      } finally {
        appStore.hideDataLoading();
      }
    });
    
    return {
      currentMonthFormatted,
      totalExpense,
      expenseCategories,
      paymentMethods,
      categories,
      sortOptions,
      selectedCategory,
      selectedPayment,
      sortField,
      selectedCategoryName,
      selectedPaymentName,
      sortLabel,
      filteredExpenses,
      formatCurrency,
      formatDateShort,
      getCategoryName,
      handleCategoryChange,
      handlePaymentChange,
      handleSortChange,
      addNewExpense
    };
  }
});
</script>

<style scoped>
.expense-container {
  padding: 16px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.month-title {
  font-size: 18px;
  font-weight: bold;
}

.total-expense {
  font-size: 16px;
  font-weight: bold;
  color: #e74c3c;
}

.filters {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.filter-item {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.expense-list {
  height: calc(100vh - 250px);
}

.expense-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  background-color: #f8f8f8;
  border-radius: 8px;
}

.left {
  display: flex;
  flex-direction: column;
}

.category {
  font-weight: bold;
  margin-bottom: 4px;
}

.date {
  font-size: 12px;
  color: #777;
  margin-bottom: 4px;
}

.description {
  font-size: 12px;
  color: #555;
}

.amount {
  font-weight: bold;
  color: #e74c3c;
}

.empty {
  text-align: center;
  padding: 40px;
  color: #777;
}

.add-btn {
  margin-top: 16px;
  background-color: #e74c3c;
  color: white;
  border-radius: 6px;
}
</style>