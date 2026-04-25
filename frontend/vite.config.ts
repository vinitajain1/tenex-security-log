import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  // Locally without docker use:http://localhost:8000
  // Inside Docker Compose, it uses:http://backend:8000
  // docker-compose.yml sets env.VITE_BACKEND_PROXY_TARGET
  const backendTarget = env.VITE_BACKEND_PROXY_TARGET || 'http://localhost:8000'; 

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/login': {
          target: backendTarget,
          changeOrigin: true,
        },
        '/upload_file': {
          target: backendTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
