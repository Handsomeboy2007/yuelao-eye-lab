import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/zcool-kuaile/400.css';
import './index.css';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

createRoot(rootElement).render(
  <HashRouter>
    <App />
  </HashRouter>,
);

// 生产环境注册最小 PWA service worker。它只缓存静态应用外壳，跳过所有 /api/ 请求。
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = new URL('sw.js', document.baseURI).toString();
    const scope = new URL('./', document.baseURI).toString();
    navigator.serviceWorker.register(swUrl, { scope }).catch(() => {
      // 安装到主屏幕仍可使用；离线缓存失败不影响在线功能。
    });
  });
}
