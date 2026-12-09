import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import KioskPage from './KioskPage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <KioskPage />
  </StrictMode>,
)
