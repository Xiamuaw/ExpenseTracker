<template>
  <view v-if="warningMessage" class="budget-warning" :class="warningLevel">
    <text class="warning-icon">⚠️</text>
    <text class="warning-message">{{ warningMessage }}</text>
    <button @click="showBudgetSettings" class="settings-btn">设置</button>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { useAppStore } from '@/store/appStore';
import { useBillStore } from '@/store/billStore';
import { useCategoryStore } from '@/store/categoryStore'; // 添加分类状态管理

export default defineComponent({
  setup() {
    const billStore = useBillStore();
    const categoryStore = useCategoryStore(); // 使用分类状态管理
    
    // 预算预警信息
    const warningMessage = computed(() => billStore.budgetWarning);
    
    // 预警级别
    const warningLevel = computed(() => {
      if (!warningMessage.value) return '';
      return warningMessage.value.includes('警告') ? 'critical' : 'warning';
    });
    
    // 显示预算设置
    const showBudgetSettings = () => {
      uni.navigateTo({
        url: '/pages/Settings?tab=budget'
      });
    };
    
    // 检查每日预算
    const checkDailyBudget = (dailyExpense: number, dailyBudget: number) => {
      if (dailyBudget <= 0) return false;
      return dailyExpense >= dailyBudget;
    };
    
    // 更新预算设置 - 现在通过分类状态管理
    const updateBudgetSettings = (month: string, amount: number) => {
      categoryStore.saveBudgetSettings(month, amount);
    };
    
    return {
      warningMessage,
      warningLevel,
      showBudgetSettings,
      checkDailyBudget,
      updateBudgetSettings
    };
  }
});
</script>
<style scoped>
.budget-warning {
  display: flex;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  margin: 16px 0;
  background-color: #fffbe6;
  border: 1px solid #ffe58f;
}

.budget-warning.critical {
  background-color: #fff1f0;
  border: 1px solid #ffa39e;
}

.warning-icon {
  font-size: 20px;
  margin-right: 8px;
}

.warning-message {
  flex: 1;
  font-size: 14px;
}

.settings-btn {
  background: none;
  border: none;
  color: #1890ff;
  font-size: 14px;
  padding: 0;
}
</style>