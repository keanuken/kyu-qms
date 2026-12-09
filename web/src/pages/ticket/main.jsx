import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import TakeTicketPage from './TakeTicketPage.jsx'
import TrackTicketPage from './TrackTicketPage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/ambil" element={<TakeTicketPage />} />
        <Route path="/lacak/:publicId" element={<TrackTicketPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
