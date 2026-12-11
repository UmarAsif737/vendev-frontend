import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { HttpsProxyAgent } from 'https-proxy-agent'

// In development the app calls /api, and Vite forwards it to the Vendraw API.
// This avoids changing Vendraw's CORS allow-list while VenDev is a preview.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VENDRAW_API_URL || 'https://api.dev.vendraw.com'
  // Behind a corporate proxy, send the forwarded calls through it too.
  const outbound = process.env.HTTPS_PROXY || process.env.https_proxy
  const agent = outbound ? new HttpsProxyAgent(outbound) : undefined
  const api = { target, changeOrigin: true, agent, rewrite: (p: string) => p.replace(/^\/api/, '') }
  return {
    plugins: [vue()],
    server: {
      proxy: {
        '/api': api,
      },
    },
    preview: {
      proxy: {
        '/api': api,
      },
    },
  }
})
