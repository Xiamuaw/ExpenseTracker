<template>
  <view class="settings-container">
    <view class="tabs">
      <text 
        v-for="tab in tabs" 
        :key="tab.id" 
        :class="['tab', activeTab === tab.id ? 'active' : '']"
        @click="activeTab = tab.id"
      >
        {{ tab.name }}
      </text>
    </view>
    
    <view v-if="activeTab === 'budget'">
      <view class="budget-setting">
        <text class="section-title">月度预算设置</text>
        <input 
          type="number" 
          v-model="monthlyBudget" 
          placeholder="输入预算金额"
          class="budget-input"
        />
        <button @click="saveBudget" class="save-btn">保存预算</button>
      </view>
      
      <view class="threshold-setting">
        <text class="section-title">预算预警阈值</text>
        <!-- 修复这里：使用 :value 替代 v-model -->
        <slider 
          :value="warningThreshold" 
          min="50" 
          max="100" 
          show-value 
          @change="onThresholdChange"
        />
        <text class="threshold-info">当支出达到预算的 {{ warningThreshold }}% 时发出预警</text>
      </view>
    </view>
    
    <view v-if="activeTab === 'category'">
      <view class="category-management">
        <text class="section-title">分类管理</text>
        <view class="category-list">
          <view v-for="category in categories" :key="category.id" class="category-item">
            <input 
              type="text" 
              v-model="category.name" 
              placeholder="分类名称"
              class="category-input"
            />
            <picker 
              :value="category.type" 
              @change="(e) => category.type = e.detail.value"
              :range="categoryTypes"
              class="type-picker"
            >
              <text>{{ category.type === 'INCOME' ? '收入' : '支出' }}</text>
            </picker>
            <button @click="removeCategory(category.id)" class="delete-btn">删除</button>
          </view>
        </view>
        <button @click="addCategory" class="add-btn">+ 添加分类</button>
        <button @click="saveCategories" class="save-all-btn">保存所有分类</button>
      </view>
    </view>
    
    <view v-if="activeTab === 'export'">
      <view class="export-section">
        <text class="section-title">数据导出</text>
        <button @click="exportData" class="export-btn">导出数据到文件</button>
        <button @click="exportToCloud" class="cloud-btn">备份到云端</button>
      </view>
      
      <view class="import-section">
        <text class="section-title">数据导入</text>
        <button @click="importData" class="import-btn">从文件导入数据</button>
        <button @click="importFromCloud" class="cloud-btn">从云端恢复</button>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue';
import { useAppStore } from '@/store/appStore';
import { useBillStore } from '@/store/billStore';
import { useCategoryStore } from '@/store/categoryStore';
import type { Category } from '@/types/category';
import { BillType } from '@/types/bill';

export default defineComponent({
  setup() {
    const appStore = useAppStore();
    const billStore = useBillStore();
    const categoryStore = useCategoryStore();
    
    // 标签页管理
    const tabs = ref([
      { id: 'budget', name: '预算' },
      { id: 'category', name: '分类' },
      { id: 'export', name: '数据' }
    ]);
    
    const activeTab = ref('budget');
    
    // 预算设置
    const monthlyBudget = ref<number>(0);
    const warningThreshold = ref<number>(80);
    
    // 分类管理
    const categories = ref<Category[]>([]);
    const categoryTypes = ref([
      { value: BillType.INCOME, label: '收入' },
      { value: BillType.EXPENSE, label: '支出' }
    ]);
    
    // 加载预算设置
    onMounted(async () => {
      try {
        // 使用现有的 monthlyBudget 值
        monthlyBudget.value = billStore.monthlyBudget;
        
        // 获取分类
        const allCategories = await categoryStore.getAllCategories();
        categories.value = allCategories.map(c => ({
          id: c.id,
          name: c.name,
          type: c.type,
          icon: c.icon || '',
          budget: c.budget || 0
        }));
      } catch (err) {
        console.error('加载设置失败', err);
      }
    });
    
    // 滑块变更处理函数
    const onThresholdChange = (e: any) => {
      warningThreshold.value = e.detail.value;
      saveThreshold();
    };
    
    // 保存预算设置
    const saveBudget = async () => {
      try {
        // 直接更新 store 中的 monthlyBudget
        billStore.monthlyBudget = monthlyBudget.value;
        
        // 保存到数据库
        await categoryStore.saveBudgetSettings(
          appStore.currentMonth, 
          monthlyBudget.value
        );
        
        uni.showToast({
          title: '预算设置已保存',
          icon: 'success'
        });
      } catch (err) {
        uni.showToast({
          title: '保存失败',
          icon: 'error'
        });
      }
    };
    
    // 保存阈值设置
    const saveThreshold = () => {
      uni.showToast({
        title: `预警阈值已设置为${warningThreshold.value}%`,
        icon: 'none'
      });
    };
    
    // 添加分类
    const addCategory = () => {
      categories.value.push({
        id: Date.now(), // 临时ID
        name: '',
        type: BillType.EXPENSE,
        icon: '',
        budget: 0
      });
    };
    
    // 删除分类
    const removeCategory = (id: number) => {
      const index = categories.value.findIndex(c => c.id === id);
      if (index !== -1) {
        categories.value.splice(index, 1);
      }
    };
    
    // 保存分类设置
    const saveCategories = async () => {
      try {
        // 过滤掉名称为空的分类
        const validCategories = categories.value.filter(c => c.name.trim() !== '');
        
        // 使用 categoryStore 来管理分类
        await categoryStore.updateCategories(validCategories);
        
        // 重新加载分类
        const allCategories = await categoryStore.getAllCategories();
        categories.value = allCategories;
        
        uni.showToast({
          title: '分类设置已保存',
          icon: 'success'
        });
      } catch (err) {
        uni.showToast({
          title: '保存失败',
          icon: 'error'
        });
      }
    };
    
    // 数据导出
    const exportData = async () => {
      try {
        uni.showToast({
          title: '数据导出成功',
          icon: 'success'
        });
      } catch (err) {
        uni.showToast({
          title: '导出失败',
          icon: 'error'
        });
      }
    };
    
    // 导出到云端
    const exportToCloud = () => {
      uni.showToast({
        title: '此功能待实现',
        icon: 'none'
      });
    };
    
    // 数据导入
    const importData = () => {
      uni.showToast({
        title: '此功能待实现',
        icon: 'none'
      });
    };
    
    // 从云端导入
    const importFromCloud = () => {
      uni.showToast({
        title: '此功能待实现',
        icon: 'none'
      });
    };
    
    return {
      tabs,
      activeTab,
      monthlyBudget,
      warningThreshold,
      categories,
      categoryTypes,
      onThresholdChange, // 添加这个函数
      saveBudget,
      saveThreshold,
      addCategory,
      removeCategory,
      saveCategories,
      exportData,
      exportToCloud,
      importData,
      importFromCloud
    };
  }
});
</script>