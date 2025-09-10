<template>
  <view class="calendar-container">
    <view class="calendar-header">
      <button @click="prevMonth">←</button>
      <text class="calendar-title">{{ currentMonth }}</text>
      <button @click="nextMonth">→</button>
    </view>
    
    <view class="calendar-grid">
      <view 
        v-for="(day, index) in calendarDays" 
        :key="index" 
        class="calendar-day"
        :class="{
          'today': day.isToday,
          'selected': day.date === selectedDate,
          'has-bills': day.hasBills
        }"
        @click="handleDateClick(day.date)"
      >
        <text class="day-number">{{ day.day }}</text>
        <view v-if="day.hasBills" class="day-indicator"></view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, ref } from 'vue';
import { useAppStore } from '@/store/appStore';
import { useBillStore } from '@/store/billStore';
import { formatDate, getMonthDays } from '@/utils/dateUtils';

export default defineComponent({
  setup() {
    const appStore = useAppStore();
    const billStore = useBillStore();
    const selectedDate = ref<string>('');
    
    // 获取当前月份和年份
    const currentMonth = computed(() => {
      const [year, month] = appStore.currentMonth.split('-');
      return `${year}年${month}月`;
    });
    
    // 渲染日历视图
    const calendarDays = computed(() => {
      const days: any[] = [];
      const [year, month] = appStore.currentMonth.split('-').map(Number);
      const daysInMonth = getMonthDays(year, month);
      const today = new Date();
      const todayStr = formatDate(today, 'YYYY-MM-DD');
      
      // 填充空白（上个月的最后几天）
      const firstDay = new Date(year, month - 1, 1).getDay();
      for (let i = 0; i < firstDay; i++) {
        days.push({ day: '', date: '', isToday: false, hasBills: false });
      }
      
      // 填充当前月的日期
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        const isToday = dateStr === todayStr;
        
        // 检查当天是否有账单 - 使用 billStore.getBillsForMonth 方法
        const hasBills = billStore.getBillsForMonth(appStore.currentMonth)?.some(
          bill => bill.date === dateStr
        );
        
        days.push({
          day,
          date: dateStr,
          isToday,
          hasBills
        });
      }
      
      return days;
    });
    
    // 处理日期点击事件
    const handleDateClick = (date: string) => {
      if (!date) return;
      
      selectedDate.value = date;
      billStore.loadDateBills(date);
      
      // 导航到账单详情页
      uni.navigateTo({
        url: `/pages/BillDetail?date=${date}`
      });
    };
    
    // 更新日历显示（月份导航）
    const updateCalendar = (direction: 'prev' | 'next') => {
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
    
    const prevMonth = () => updateCalendar('prev');
    const nextMonth = () => updateCalendar('next');
    
    return {
      currentMonth,
      calendarDays,
      selectedDate,
      handleDateClick,
      prevMonth,
      nextMonth
    };
  }
});
</script>
<style scoped>
.calendar-container {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.calendar-title {
  font-size: 18px;
  font-weight: 600;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
}

.calendar-day {
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  position: relative;
  cursor: pointer;
}

.day-number {
  font-size: 14px;
}

.today .day-number {
  color: #3498db;
  font-weight: bold;
}

.selected {
  background-color: #3498db;
  color: white;
}

.selected .day-number {
  color: white;
}

.day-indicator {
  position: absolute;
  bottom: 2px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background-color: #2ecc71;
}

.has-bills.selected .day-indicator {
  background-color: white;
}
</style>