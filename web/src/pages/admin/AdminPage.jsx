import { Button, Center, Stack, Text, Title } from '@mantine/core'
import { NavLink, Route, Routes, useOutletContext } from 'react-router'
import { useAuth } from '../../app/auth.jsx'
import SetupPage from './SetupPage.jsx'
import ServicesPage from './ServicesPage.jsx'
import ServicePointsPage from './ServicePointsPage.jsx'
import UsersPage from './UsersPage.jsx'
import SettingsPage from './SettingsPage.jsx'
import WebhooksPage from './WebhooksPage.jsx'
import classes from './admin.module.css'

const NAV_ITEMS = [
  { to: '/admin', label: 'Persiapan', end: true },
  { to: '/admin/layanan', label: 'Layanan' },
  { to: '/admin/loket', label: 'Loket' },
  { to: '/admin/petugas', label: 'Petugas' },
  { to: '/admin/pengaturan', label: 'Pengaturan' },
  { to: '/admin/webhook', label: 'Webhook' },
]

// Admin tinggal di dalam bingkai yang sama dengan petugas (AppFrame), sebagai tab Admin.
export default function AdminPage() {
  const { user, settings } = useOutletContext()
  return user.role === 'admin' ? <AdminShell user={user} settings={settings} /> : <OperatorOnly />
}

function OperatorOnly() {
  const { signOut } = useAuth()
  return (
    <Center py={96} px="md">
      <Stack align="center" gap="sm" maw={420} ta="center">
        <Title order={1} fz={24}>
          Halaman ini khusus admin
        </Title>
        <Text c="dimmed">Akun petugas memanggil antrian dari tab loket di bar atas.</Text>
        <Button variant="default" onClick={signOut} mt="sm">
          Keluar dan masuk sebagai admin
        </Button>
      </Stack>
    </Center>
  )
}

function AdminShell({ user, settings }) {
  return (
    <div className={classes.layout}>
      <nav className={classes.rail} aria-label="Menu admin">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => (isActive ? `${classes.railLink} ${classes.railLinkActive}` : classes.railLink)}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <main className={classes.main}>
        <div className={classes.content}>
          <Routes>
            <Route index element={<SetupPage settings={settings} />} />
            <Route path="layanan" element={<ServicesPage />} />
            <Route path="loket" element={<ServicePointsPage />} />
            <Route path="petugas" element={<UsersPage currentUser={user} />} />
            <Route path="pengaturan" element={<SettingsPage settings={settings} />} />
            <Route path="webhook" element={<WebhooksPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

function NotFound() {
  return (
    <Stack gap="sm" align="flex-start">
      <Title order={1} fz={24}>
        Halaman tidak ditemukan
      </Title>
      <Button component={NavLink} to="/admin" variant="default">
        Kembali ke persiapan
      </Button>
    </Stack>
  )
}
