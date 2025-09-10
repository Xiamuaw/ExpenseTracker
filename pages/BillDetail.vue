<template>
  <view class="bill-detail-container">
    <view class="date-header">
      <text class="date-title">{{ selectedDateFormatted }}</text>
      <text class="daily-total">当日总额: {{ dailyTotal > 0 ? '+' : '' }}{{ formatCurrency(dailyTotal) }}</text>
    </view>
    
    <BillTable />
    
    <button @click="saveAllBills" class="save-all-btn">保存所有更改</button>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { useBillStore } from '@/store/billStore';
import BillTable from '@/components/BillTable.vue';
import { formatDate } from '@/utils/dateUtils';
import { Bill } from '../types/bill';

export default defineComponent({
  components: {
    BillTable
  },
  setup() {
    const billStore = useBillStore();
    
    // 从URL参数获取日期
    let selectedDate = '';
    
    onLoad((query) => {
      if (query && query.date) {
        selectedDate = query.date;
        billStore.loadDateBills(selectedDate);
      }
    });
    
    // 格式化日期显示
    const selectedDateFormatted = computed(() => {
      if (!selectedDate) return '';
      const date = new Date(selectedDate);
      return formatDate(date, 'YYYY年MM月DD日');
    });
    
    // 获取当日总额
    const dailyTotal = computed(() => billStore.dailyTotal);
    
    // 格式化货币
    const formatCurrency = (value: number) => {
      return value.toLocaleString('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 2
      });
    };
    
    // 保存所有账单
    const saveAllBills = async () => {
      try {
        for (const bill of billStore.dailyBills) {
          await billStore.saveBillData(bill);
        }
        uni.showToast({
          title: '所有账单已保存',
          icon: 'success'
        });
      } catch (err) {
        uni.showToast({
          title: '保存失败',
          icon: 'error'
        });
      }
    };
    
    // 处理表格编辑
    const handleTableEdit = (bill: Bill) => {
      billStore.setEditingBill(bill);
    };
    
    return {
      selectedDateFormatted,
      dailyTotal,
      formatCurrency,
      saveAllBills,
      handleTableEdit
    };
  }
});
</script>

<style scoped>
.bill-detail-container {
  padding: 16px;
}

.date-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}

.date-title {
  font-size: 18px;
  font-weight: bold;
}

.daily-total {
  font-size: 16px;
  font-weight: bold;
  color: #3498db;
}

.save-all-btn {
  margin-top: 20px;
  background-color: #2ecc71;
  color: white;
  border-radius: 6px;
}
</style>