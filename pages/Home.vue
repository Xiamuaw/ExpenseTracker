<template>
  <view class="home-container">
    <view class="header">
      <text class="month-title">{{ currentMonthFormatted }}</text>
      <view class="summary-box">
        <text>收入: ¥{{ monthlySummary?.totalIncome || 0 }}</text>
        <text>支出: ¥{{ monthlySummary?.totalExpense || 0 }}</text>
        <text class="balance">余额: ¥{{ monthlySummary?.netBalance || 0 }}</text>
      </view>
    </view>
    
    <BudgetWarning />
    
    <Calendar />
    
    <ChartDisplay />
    
    <view class="quick-actions">
      <button @click="navigateToBillDetail" class="action-btn">添加今日账单</button>
      <button @click="navigateToSettings" class="action-btn">设置预算</button>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted } from 'vue';
import { useAppStore } from '@/store/appStore';
import { useBillStore } from '@/store/billStore';
import Calendar from '@/components/Calendar.vue';
import BudgetWarning from '@/components/BudgetWarning.vue';
import ChartDisplay from '@/components/ChartDisplay.vue';

export default defineComponent({
  components: {
    Calendar,
    BudgetWarning,
    ChartDisplay
  },
  setup() {
    const appStore = useAppStore();
    const billStore = useBillStore();
    
    // 获取当前月份（格式化）
    const currentMonthFormatted = computed(() => {
      const [year, month] = appStore.currentMonth.split('-');
      return `${year}年${month}月`;
    });
    
    // 获取月度汇总数据
    const monthlySummary = computed(() => billStore.monthlySummary);
    
    // 加载月度数据
    onMounted(async () => {
      try {
        appStore.showDataLoading('正在加载数据...');
        await billStore.loadMonthlyData();
      } catch (err) {
        appStore.setError('加载数据失败');
      } finally {
        appStore.hideDataLoading();
      }
    });
    
    // 处理日历导航
    const handleCalendarNavigation = (direction: 'prev' | 'next') => {
      const [year, month] = appStore.currentMonth.split('-').map(Number);
      
      let newYear = year;
      let newMonth = month;
      
      if (direction === 'prev') {
        if (month === 1) {
          newMonth = 12;
          newYear = year - 1;
        } else {
          newMonth = month - 1;
        }
      } else {
        if (month === 12) {
          newMonth = 1;
          newYear = year + 1;
        } else {
          newMonth = month + 1;
        }
      }
      
      const newMonthStr = `${newYear}-${newMonth.toString().padStart(2, '0')}`;
      appStore.setCurrentMonth(newMonthStr);
      billStore.loadMonthlyData(newMonthStr);
    };
    
    // 导航到账单详情页
    const navigateToBillDetail = () => {
      const today = new Date();
      const dateStr = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;
      uni.navigateTo({
        url: `/pages/BillDetail?date=${dateStr}`
      });
    };
    
    // 导航到设置页
    const navigateToSettings = () => {
      uni.navigateTo({
        url: '/pages/Settings'
      });
    };
    
    // 显示汇总信息
    const showSummary = () => {
      if (monthlySummary.value) {
        uni.showToast({
          title: `本月收入: ¥${monthlySummary.value.totalIncome} 支出: ¥${monthlySummary.value.totalExpense}`,
          icon: 'none',
          duration: 3000
        });
      }
    };
    
    return {
      currentMonthFormatted,
      monthlySummary,
      handleCalendarNavigation,
      navigateToBillDetail,
      navigateToSettings,
      showSummary
    };
  }
});
</script>

<style scoped>
.home-container {
  padding: 16px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.month-title {
  font-size: 20px;
  font-weight: bold;
}

.summary-box {
  background-color: #f8f8f8;
  border-radius: 8px;
  padding: 8px 12px;
}

.summary-box text {
  display: block;
  font-size: 14px;
}

.balance {
  font-weight: bold;
  color: #3498db;
}

.quick-actions {
  display: flex;
  gap: 16px;
  margin-top: 20px;
}

.action-btn {
  flex: 1;
  background-color: #3498db;
  color: white;
  border-radius: 6px;
  font-size: 14px;
}
</style>