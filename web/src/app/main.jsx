import '@mantine/core/styles.css'
import './global.css'
import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import { MantineProvider } from '@mantine/core'
import { AuthProvider } from './auth.jsx'
import { theme } from './theme.js'

// Dipisah per halaman supaya petugas di HP tidak ikut mengunduh kode admin.
const OperatorPage = lazy(() => import('../pages/operator/OperatorPage.jsx'))
const AdminPage = lazy(() => import('../pages/admin/AdminPage.jsx'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="light">
      <AuthProvider>
        <BrowserRouter>
          <Suspense>
            <Routes>
              <Route path="/petugas/*" element={<OperatorPage />} />
              <Route path="/admin/*" element={<AdminPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </MantineProvider>
  </StrictMode>,
)
