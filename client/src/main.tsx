import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/global.css'
import './store/theme'

const rootEl = document.getElementById('root')!

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, color: '#00f0ff' }}>
          <h2>页面渲染出错</h2>
          <pre style={{ color: '#ff5555', whiteSpace: 'pre-wrap' }}>{this.state.error.message}</pre>
        </div>
      )
    }
    return this.props.children
  }
}

try {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>,
  )
  rootEl.dataset.booted = '1'
} catch (error) {
  rootEl.innerHTML = `<div style="padding:32px;color:#ff5555">启动失败: ${String(error)}</div>`
}
