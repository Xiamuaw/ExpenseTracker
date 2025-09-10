import { createPinia } from 'pinia';
import type { App } from 'vue';

// 创建 Pinia 实例
const pinia = createPinia();

/**
 * 安装 Pinia 状态管理
 * @param app - Vue 应用实例
 */
export function setupStore(app: App<Element>) {
  app.use(pinia);
}

// 导出 Pinia 实例
export default pinia;
// store/index.ts
export * from './appStore';
export * from './billStore';
export * from './categoryStore';