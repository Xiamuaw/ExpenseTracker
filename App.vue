<script lang="ts">
import { defineComponent, onMounted } from 'vue';
import { useAppStore, useBillStore } from './store';

export default defineComponent({
  setup() {
    const appStore = useAppStore();
    const billStore = useBillStore();
    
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
    
    return {
      appStore,
      billStore
    };
  }
});
</script>