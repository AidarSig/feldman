import '@fontsource-variable/oswald'
import '@fontsource-variable/golos-text'
import '@fontsource/jetbrains-mono/cyrillic-400.css'
import { Shell } from './components/Shell'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <Shell />
  </BrowserRouter>,
)
