<template>
  <view class="income-container">
    <view class="header">
      <text class="month-title">{{ currentMonthFormatted }}</text>
      <text class="total-income">总收入: ¥{{ totalIncome }}</text>
    </view>
    
    <view class="filters">
      <picker :value="selectedCategory" @change="handleCategoryChange" :range="categories" range-key="name">
        <view class="filter-item">
          <text>分类: {{ selectedCategoryName }}</text>
        </view>
      </picker>
      
      <picker :value="sortField" @change="handleSortChange" :range="sortOptions" range-key="label">
        <view class="filter-item">
          <text>排序: {{ sortLabel }}</text>
        </view>
      </picker>
    </view>
    
    <scroll-view scroll-y class="income-list">
      <view v-for="income in filteredIncomes" :key="income.id" class="income-item">
        <view class="left">
          <text class="category">{{ getCategoryName(income.category_id) }}</text>
          <text class="date">{{ formatDateShort(income.date) }}</text>
        </view>
        <view class="right">
          <text class="amount">+{{ formatCurrency(income.amount) }}</text>
        </view>
      </view>
      
      <view v-if="filteredIncomes.length === 0" class="empty">
        <text>没有收入记录</text>
      </view>
    </scroll-view>
    
    <button @click="addNewIncome" class="add-btn">+ 添加收入</button>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted, ref } from 'vue';
import { useAppStore } from '@/store/appStore';
import { useBillStore } from '@/store/billStore';
import { formatDate } from '@/utils/dateUtils';
import { BillType } from '@/types/bill';

type IncomeRecord = {
  id: number;
  date: string;
  category_id: number;
  amount: number;
  description: string;
};

export default defineComponent({
  setup() {
    const appStore = useAppStore();
    const billStore = useBillStore();
    
    const currentMonthFormatted = computed(() => {
      const [year, month] = appStore.currentMonth.split('-');
      return `${year}年${month}月`;
    });
    
    const incomes = ref<IncomeRecord[]>([]);
    const incomeCategories = ref<{ id: number; name: string }[]>([]);
    const selectedCategory = ref<number | null>(null);
    const sortField = ref<'date' | 'amount'>('date');
    const sortDirection = ref<'asc' | 'desc'>('desc');
    
    const sortOptions = ref([
      { value: 'date', label: '日期 (新到旧)', direction: 'desc' },
      { value: 'date-asc', label: '日期 (旧到新)', direction: 'asc' },
      { value: 'amount', label: '金额 (高到低)', direction: 'desc' },
      { value: 'amount-asc', label: '金额 (低到高)', direction: 'asc' }
    ]);
    
    const formatCurrency = (value: number) => {
      return value.toFixed(2);
    };
    
    const formatDateShort = (dateStr: string) => {
      const date = new Date(dateStr);
      return formatDate(date, 'MM/DD');
    };
    
    const getCategoryName = (categoryId: number) => {
      const category = incomeCategories.value.find(c => c.id === categoryId);
      return category ? category.name : '其他';
    };
    
    const selectedCategoryName = computed(() => {
      if (!selectedCategory.value) return '全部';
      const category = incomeCategories.value.find(c => c.id === selectedCategory.value);
      return category ? category.name : '全部';
    });
    
    const sortLabel = computed(() => {
      const option = sortOptions.value.find(opt => 
        opt.value === sortField.value || 
        opt.value === `${sortField.value}-${sortDirection.value}`
      );
      return option ? option.label : '日期 (新到旧)';
    });
    
    const categories = computed(() => {
      return [
        { id: null, name: '全部' },
        ...incomeCategories.value
      ];
    });
    
    const filterByCategory = (categoryId: number | null) => {
      if (!categoryId) return incomes.value;
      return incomes.value.filter(income => income.category_id === categoryId);
    };
    
    const sortIncomeRecords = (records: IncomeRecord[]) => {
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
    
    const filteredIncomes = computed(() => {
      let result = filterByCategory(selectedCategory.value);
      result = sortIncomeRecords(result);
      return result;
    });
    
    const totalIncome = computed(() => {
      return filteredIncomes.value.reduce((sum, income) => sum + income.amount, 0);
    });
    
    const handleCategoryChange = (e: any) => {
      const index = e.detail.value;
      selectedCategory.value = categories.value[index].id;
    };
    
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
    
    const addNewIncome = () => {
      uni.navigateTo({
        url: '/pages/BillDetail'
      });
    };
    
    onMounted(async () => {
      try {
        appStore.showDataLoading('正在加载收入数据...');
        
        await billStore.loadMonthlyData();
        
        // 修改这里：将Bill类型转换为IncomeRecord类型
        const allBills = billStore.monthlyBillsCache[appStore.currentMonth] || [];
        incomes.value = allBills
          .filter(bill => bill.type === BillType.INCOME)
          .map(bill => ({
            id: bill.id,
            date: bill.date,
            category_id: bill.category_id,
            amount: bill.amount,
            description: bill.description || ''
          }));
        
        const allCategories = await billStore.getAllCategories();
        incomeCategories.value = allCategories
          .filter(c => c.type === 'INCOME')
          .map(c => ({ id: c.id, name: c.name }));
          
      } catch (err) {
        appStore.setError('加载收入数据失败');
      } finally {
        appStore.hideDataLoading();
      }
    });
    
    return {
      currentMonthFormatted,
      totalIncome,
      incomeCategories,
      categories,
      sortOptions,
      selectedCategory,
      sortField,
      selectedCategoryName,
      sortLabel,
      filteredIncomes,
      formatCurrency,
      formatDateShort,
      getCategoryName,
      handleCategoryChange,
      handleSortChange,
      addNewIncome
    };
  }
});
</script>

<style scoped>
.income-container {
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

.total-income {
  font-size: 16px;
  font-weight: bold;
  color: #2ecc71;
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

.income-list {
  height: calc(100vh - 220px);
}

.income-item {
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
}

.amount {
  font-weight: bold;
  color: #2ecc71;
}

.empty {
  text-align: center;
  padding: 40px;
  color: #777;
}

.add-btn {
  margin-top: 16px;
  background-color: #2ecc71;
  color: white;
  border-radius: 6px;
}
</style>