<template>
  <view class="chart-container">
    <view class="chart-header">
      <text class="chart-title">收支趋势</text>
      <picker :value="chartType" @change="(e) => chartType = e.detail.value" :range="chartTypes">
        <text class="chart-type-picker">{{ chartType === 'trend' ? '趋势图' : '饼图' }}</text>
      </picker>
    </view>
    
    <canvas 
      v-if="chartType === 'trend'" 
      id="trendChart" 
      canvas-id="trendChart" 
      class="chart-canvas"
    ></canvas>
    
    <canvas 
      v-else 
      id="pieChart" 
      canvas-id="pieChart" 
      class="chart-canvas"
    ></canvas>
    
    <button @click="updateChartData" class="refresh-btn">刷新图表</button>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, watch, computed } from 'vue';
import { useAppStore } from '@/store/appStore';
import { useBillStore } from '@/store/billStore';
import uCharts from '@qiun/ucharts';

type ChartInstance = {
  updateData?: (data: any) => void;
  clear?: () => void;
};

export default defineComponent({
  setup() {
    const appStore = useAppStore();
    const billStore = useBillStore();
    
    const chartType = ref<'trend' | 'pie'>('trend');
    const chartTypes = ref(['trend', 'pie']);
    
    let trendChart: ChartInstance | null = null;
    let pieChart: ChartInstance | null = null;
    
    // 获取图表数据
    const chartData = computed(() => {
      if (!billStore.monthlySummary) return null;
      
      if (chartType.value === 'trend') {
        // 使用 dailyAggregatedData 生成趋势图数据
        const dailyData = billStore.dailyAggregatedData;
        const dates = Object.keys(dailyData).sort();
        
        return {
          labels: dates,
          datasets: [{
            label: '收支趋势',
            data: dates.map(date => dailyData[date].income - dailyData[date].expense),
            borderColor: '#3498db',
            backgroundColor: 'rgba(52, 152, 219, 0.2)',
            tension: 0.3
          }]
        };
      } else {
        // 生成饼图数据
        const incomeData = billStore.incomeCategories.map(category => {
          const amount = billStore.getBillsForMonth(appStore.currentMonth)
            .filter(bill => bill.category_id === category.id)
            .reduce((sum, bill) => sum + bill.amount, 0);
          return { name: category.name, value: amount };
        }).filter(item => item.value > 0);
        
        const expenseData = billStore.expenseCategories.map(category => {
          const amount = billStore.getBillsForMonth(appStore.currentMonth)
            .filter(bill => bill.category_id === category.id)
            .reduce((sum, bill) => sum + bill.amount, 0);
          return { name: category.name, value: amount };
        }).filter(item => item.value > 0);
        
        const data = [...incomeData, ...expenseData];
        
        return {
          labels: data.map(item => item.name),
          datasets: [{
            data: data.map(item => item.value),
            backgroundColor: data.map((_, index) => {
              const colors = ['#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6', '#1abc9c', '#d35400', '#c0392b'];
              return colors[index % colors.length];
            })
          }]
        };
      }
    });
    
    // 渲染趋势图表
    const renderTrendChart = () => {
      if (!chartData.value) return;
      
      const canvas = uni.createCanvasContext('trendChart', this);
      const systemInfo = uni.getSystemInfoSync();
      
      trendChart = new uCharts({
        canvas,
        width: systemInfo.windowWidth - 32,
        height: 300,
        categories: chartData.value.labels,
        series: chartData.value.datasets,
        animation: true,
        background: '#FFFFFF',
        padding: [15, 15, 0, 15],
        xAxis: {
          disableGrid: true
        },
        yAxis: {
          data: [
            { min: 0 }
          ]
        },
        extra: {
          line: {
            type: 'curve'
          }
        }
      });
    };
    
    // 渲染饼状图
    const renderPieChart = () => {
      if (!chartData.value) return;
      
      const canvas = uni.createCanvasContext('pieChart', this);
      const systemInfo = uni.getSystemInfoSync();
      
      pieChart = new uCharts({
        canvas,
        width: systemInfo.windowWidth - 32,
        height: 300,
        categories: chartData.value.labels,
        series: chartData.value.datasets,
        type: 'pie',
        animation: true,
        background: '#FFFFFF',
        padding: [15, 15, 0, 15],
        extra: {
          pie: {
            label: true,
            legend: true
          }
        }
      });
    };
    
    // 更新图表数据
    const updateChartData = () => {
      if (chartType.value === 'trend' && trendChart && chartData.value) {
        trendChart.updateData?.(chartData.value);
      } else if (pieChart && chartData.value) {
        pieChart.updateData?.(chartData.value);
      }
    };
    
    // 初始化图表
    onMounted(() => {
      setTimeout(() => {
        if (chartType.value === 'trend') {
          renderTrendChart();
        } else {
          renderPieChart();
        }
      }, 300);
    });
    
    // 监听图表类型变化
    watch(chartType, (newType) => {
      setTimeout(() => {
        if (newType === 'trend') {
          renderTrendChart();
        } else {
          renderPieChart();
        }
      }, 300);
    });
    
    // 监听数据变化
    watch(() => billStore.monthlySummary, () => {
      updateChartData();
    });
    
    return {
      chartType,
      chartTypes,
      updateChartData
    };
  }
});
</script>

<style scoped>
.chart-container {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-top: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.chart-title {
  font-size: 18px;
  font-weight: bold;
}

.chart-type-picker {
  padding: 4px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.chart-canvas {
  width: 100%;
  height: 300px;
}

.refresh-btn {
  margin-top: 16px;
  background-color: #3498db;
  color: white;
  border-radius: 6px;
}
</style>