import { createSSRApp } from 'vue';
import App from './App.vue';
import { setupStore } from './store';
import { initDatabase } from './database/db';
import { useAppStore } from './store/appStore'; // 添加缺失的导入

export function createApp() {
  const app = createSSRApp(App);
  
  // 安装 Pinia 状态管理
  setupStore(app);
  
  // 全局错误处理
  app.config.errorHandler = (err, vm, info) => {
    console.error('Global error:', { err, vm, info });
    
    // 在应用状态中记录错误
    const appStore = useAppStore();
    appStore.setError(`发生错误: ${err instanceof Error ? err.message : String(err)}`);
  };
  
  // 全局属性定义
  app.config.globalProperties.$appName = '个人财务管理';
  app.config.globalProperties.$version = '1.0.0';
  
  // 初始化数据库（非阻塞）
  initDatabase().catch((err) => {
    console.error('Database initialization failed:', err);
    const appStore = useAppStore();
    appStore.setError('数据库初始化失败，请重启应用');
  });
  
  return { app };
}