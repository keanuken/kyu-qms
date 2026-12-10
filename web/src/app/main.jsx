import '@mantine/core/styles.css'
import './global.css'
import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { MantineProvider } from '@mantine/core'
import { AppFrame } from './AppFrame.jsx'
import { AuthProvider, RequireUser } from './auth.jsx'
import LoginPage from './LoginPage.jsx'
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
              <Route path="/login" element={<LoginPage />} />
              <Route element={<RequireUser>{(user) => <AppFrame user={user} />}</RequireUser>}>
                <Route path="/petugas/*" element={<OperatorPage />} />
                <Route path="/admin/*" element={<AdminPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </MantineProvider>
  </StrictMode>,
)
