import { defineConfig } from 'vite';

// Cấu hình đóng gói bản đồ giải phẫu 3D với đường dẫn tương đối để chạy độc lập ở mọi thư mục
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'tai-nguyen',
    sourcemap: false,
  },
});
