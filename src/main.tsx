import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'
import App from './App'
import './styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Toaster richColors position="top-center" duration={2000}/>
  </StrictMode>,
)

const loading = document.getElementById('page-loading')

if (loading) {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      loading.classList.add('page-loading--leaving')
      loading.setAttribute('aria-hidden', 'true')
    })
  })

  loading.addEventListener('transitionend', () => loading.remove(), { once: true })

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    loading.remove()
  }
}
