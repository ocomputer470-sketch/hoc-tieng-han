import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/noto-sans-kr/500.css'
import './theme/themes.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { createBrowserStore } from './progress/browserStore'
import { ProgressProvider } from './progress/ProgressContext'

// Nơi duy nhất chọn chỗ lưu tiến độ. Giai đoạn 6 đổi dòng này sang bản dùng database.
const store = createBrowserStore()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider store={store}>
      <App />
    </ProgressProvider>
  </StrictMode>,
)
