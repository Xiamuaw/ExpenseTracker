<template>
  <view class="bill-table-container">
    <view class="table-header">
      <text class="header-cell">类型</text>
      <text class="header-cell">金额</text>
      <text class="header-cell">分类</text>
      <text class="header-cell">描述</text>
      <text class="header-cell actions">操作</text>
    </view>
    
    <view v-for="(bill, index) in dailyBills" :key="bill.id || index" class="table-row">
      <picker 
        :value="bill.type" 
        @change="(e) => handleTypeChange(index, e.detail.value)"
        :range="billTypes"
        class="type-picker"
      >
        <text :class="['type-cell', bill.type === 'INCOME' ? 'income' : 'expense']">
          {{ bill.type === 'INCOME' ? '收入' : '支出' }}
        </text>
      </picker>
      
      <input 
        type="number" 
        v-model="bill.amount" 
        @input="validateRowData(index)"
        class="amount-input"
      />
      
      <picker 
        :value="bill.category_id" 
        @change="(e) => handleCategoryChange(index, parseInt(e.detail.value))"
        :range="categories"
        range-key="name"
        class="category-picker"
      >
        <text class="category-cell">
          {{ getCategoryName(bill.category_id) }}
        </text>
      </picker>
      
      <input 
        type="text" 
        v-model="bill.description" 
        placeholder="添加描述"
        class="description-input"
      />
      
      <view class="actions-cell">
        <button @click="saveBill(index)" class="save-btn">保存</button>
        <button @click="removeRow(index)" class="delete-btn">删除</button>
      </view>
    </view>
    
    <button @click="addNewRow" class="add-btn">+ 添加记录</button>
    
    <view class="table-footer">
      <text>总收入: {{ totalIncome }}</text>
      <text>总支出: {{ totalExpense }}</text>
      <text class="total">余额: {{ calculateBalance }}</text>
    </view>
  </view>
</template>

<script lang="ts">
import { defineComponent, computed, ref, onMounted } from 'vue';
import { useBillStore } from '@/store/billStore';
import { useCategoryStore } from '@/store/categoryStore'; // 添加分类状态管理
import type { Bill } from '@/types/bill';
import { BillType } from '@/types/bill'; // 导入 BillType 枚举

export default defineComponent({
  setup() {
    const billStore = useBillStore();
    const categoryStore = useCategoryStore(); // 使用分类状态管理
    const dailyBills = ref<Bill[]>([]);
    
    // 获取分类数据 - 现在从 categoryStore 获取
    const categories = computed(() => categoryStore.categories.map(c => ({ 
      id: c.id, 
      name: c.name 
    })));
    
    // 账单类型选项 - 使用 BillType 枚举
    const billTypes = ref([
      BillType.INCOME, 
      BillType.EXPENSE
    ]);
    
    // 添加新行
    const addNewRow = () => {
      dailyBills.value.push({
        type: BillType.EXPENSE, // 使用枚举值
        amount: 0,
        date: billStore.dailyBills.length ? billStore.dailyBills[0].date : '',
        category_id: categories.value[0]?.id || 0,
        description: ''
      } as Bill);
    };
    
    // 移除行
    const removeRow = async (index: number) => {
      const bill = dailyBills.value[index];
      
      if (bill.id) {
        await billStore.deleteBillRecord(bill.id);
      }
      
      dailyBills.value.splice(index, 1);
    };
    
    // 验证行数据
    const validateRowData = (index: number) => {
      const bill = dailyBills.value[index];
      
      // 验证金额
      if (bill.amount < 0) {
        bill.amount = 0;
      }
    };
    
    // 计算表格总计
    const totalIncome = computed(() => {
      return dailyBills.value
        .filter(bill => bill.type === BillType.INCOME) // 使用枚举值
        .reduce((sum, bill) => sum + bill.amount, 0);
    });
    
    const totalExpense = computed(() => {
      return dailyBills.value
        .filter(bill => bill.type === BillType.EXPENSE) // 使用枚举值
        .reduce((sum, bill) => sum + bill.amount, 0);
    });
    
    const calculateBalance = computed(() => {
      return totalIncome.value - totalExpense.value;
    });
    
    // 处理类型变更 - 使用 BillType 类型
    const handleTypeChange = (index: number, type: BillType) => {
      dailyBills.value[index].type = type;
    };
    
    // 处理分类变更
    const handleCategoryChange = (index: number, categoryId: number) => {
      dailyBills.value[index].category_id = categoryId;
    };
    
    // 获取分类名称
    const getCategoryName = (categoryId: number) => {
      const category = categories.value.find(c => c.id === categoryId);
      return category ? category.name : '未知分类';
    };
    
    // 保存账单
    const saveBill = async (index: number) => {
      const bill = dailyBills.value[index];
      await billStore.saveBillData(bill);
    };
    
    onMounted(async () => {
      // 初始化表格数据
      dailyBills.value = [...billStore.dailyBills];
      
      // 如果没有数据，添加一行
      if (dailyBills.value.length === 0) {
        addNewRow();
      }
    });
    
    return {
      dailyBills,
      categories,
      billTypes,
      addNewRow,
      removeRow,
      validateRowData,
      totalIncome,
      totalExpense,
      calculateBalance,
      handleTypeChange,
      handleCategoryChange,
      getCategoryName,
      saveBill
    };
  }
});
</script>
<style scoped>
.bill-table-container {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-top: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.table-header, .table-row {
  display: grid;
  grid-template-columns: 80px 100px 1fr 2fr 120px;
  gap: 8px;
  align-items: center;
  padding: 8px 0;
}

.table-header {
  border-bottom: 1px solid #eee;
  font-weight: bold;
}

.table-row {
  border-bottom: 1px solid #f5f5f5;
}

.type-cell {
  padding: 4px 8px;
  border-radius: 4px;
  text-align: center;
  font-size: 14px;
}

.income {
  background-color: rgba(46, 204, 113, 0.2);
  color: #27ae60;
}

.expense {
  background-color: rgba(231, 76, 60, 0.2);
  color: #c0392b;
}

.amount-input, .description-input {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 6px;
  font-size: 14px;
}

.category-cell {
  padding: 6px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.actions-cell {
  display: flex;
  gap: 4px;
}

.save-btn, .delete-btn {
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 4px;
}

.save-btn {
  background-color: #3498db;
  color: white;
}

.delete-btn {
  background-color: #e74c3c;
  color: white;
}

.add-btn {
  width: 100%;
  margin-top: 16px;
  background-color: #2ecc71;
  color: white;
  border-radius: 6px;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 8px;
  border-top: 1px solid #eee;
  font-weight: bold;
}

.total {
  color: #3498db;
}
</style>