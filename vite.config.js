import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// base 用相對路徑，放到 GitHub Pages 的任何 repo 名稱底下都能正常載入
export default defineConfig({ base: './', plugins: [vue()] });
