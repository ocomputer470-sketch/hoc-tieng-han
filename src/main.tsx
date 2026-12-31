import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/noto-sans-kr/500.css'
import '@fontsource/grenze/700.css'
import './theme/themes.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { createBrowserStore } from './progress/browserStore'
import { ProgressProvider } from './progress/ProgressContext'
import { startAccount } from './sync/account'

// Tiến độ luôn lưu trên trình duyệt trước. Đăng nhập thì được khớp thêm với tài khoản.
const store = createBrowserStore()
startAccount(store)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider store={store}>
      <App />
    </ProgressProvider>
  </StrictMode>,
)
