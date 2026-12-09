import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import TvPage from './TvPage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TvPage />
  </StrictMode>,
)
