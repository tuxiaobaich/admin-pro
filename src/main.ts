import { createApp } from "vue";
import App from "./App.vue"
import router from './router';
import pinia  from "./store";
import './styles/index.less';
const app = createApp(App)
app.use(router)
app.use(pinia)
app.mount('#app')

// 在main.js中添加
window.addEventListener('load', () => {
    const [navigation] = performance.getEntriesByType('navigation');
    if (navigation) {
      console.log('页面总加载耗时(ms):', navigation.duration);
    }
  });

  window.addEventListener('load', () => {
    setTimeout(() => { // 确保 loadEventEnd 已经有值
      const [navigation] = performance.getEntriesByType('navigation');
      if (navigation) {
        console.log('页面总加载耗时(ms):', navigation.duration);
      } 
    }, 0);
  });