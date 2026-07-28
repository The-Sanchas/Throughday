import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import NotchApp from './notch/NotchApp'
import './styles/global.css'

const isNotch = window.location.hash.replace('#', '') === 'notch'

if (isNotch) {
  document.body.classList.add('notch-body')
  import('./notch/notch.css')
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{isNotch ? <NotchApp /> : <App />}</React.StrictMode>,
)
