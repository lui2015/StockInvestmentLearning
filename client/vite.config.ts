import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'redirect-base-without-slash',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/StockInvestmentLearning') {
            res.statusCode = 302
            res.setHeader('Location', '/StockInvestmentLearning/')
            res.end()
            return
          }
          next()
        })
      },
    },
  ],
  base: '/StockInvestmentLearning/',
  server: {
    port: 5174,
    strictPort: true,
    headers: {
      'Cache-Control': 'no-store',
    },
    proxy: {
      '/StockInvestmentLearning/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/StockInvestmentLearning/uploads': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    }
  }
})
