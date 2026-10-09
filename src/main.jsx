/**
 * main.jsx — Application entry point.
 *
 * This file mounts the React app into the DOM.
 *
 * <BrowserRouter> wraps the entire app so that React Router
 * can manage navigation (URL changes) without full page reloads.
 *
 * <StrictMode> enables extra development-time checks in React
 * (has no effect in production builds).
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
