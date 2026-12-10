import { AppShell, Burger, Button, Center, Loader, Stack, Text, Title } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { NavLink, Route, Routes } from 'react-router'
import { useAuth } from '../../app/auth.jsx'
import { useResource } from '../../app/api.js'
import LoginPage from '../../app/LoginPage.jsx'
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

export default function AdminPage() {
  const { user, checking } = useAuth()

  if (checking) {
    return (
      <Center h="100vh">
        <Loader size="sm" />
      </Center>
    )
  }
  if (!user) return <LoginPage purpose="Halaman admin untuk menyiapkan layanan, loket, dan petugas." />
  if (user.role !== 'admin') return <OperatorOnly />
  return <AdminShell user={user} />
}

function OperatorOnly() {
  const { signOut } = useAuth()
  return (
    <Center h="100vh" p="md">
      <Stack align="center" gap="sm" maw={420} ta="center">
        <Title order={1} fz={24}>
          Halaman ini khusus admin
        </Title>
        <Text c="dimmed">Akun petugas memanggil antrian dari halaman petugas.</Text>
        <Button component="a" href="/petugas" mt="sm">
          Buka halaman petugas
        </Button>
        <Button variant="subtle" onClick={signOut}>
          Keluar dan masuk sebagai admin
        </Button>
      </Stack>
    </Center>
  )
}

function AdminShell({ user }) {
  const { signOut } = useAuth()
  const [navOpened, nav] = useDisclosure(false)
  const settings = useResource('/settings')
  const businessName = settings.data?.businessName ?? ''

  return (
    <AppShell
      header={{ height: { base: 56, sm: 0 } }}
      navbar={{ width: 248, breakpoint: 'sm', collapsed: { mobile: !navOpened } }}
      padding={0}
    >
      <AppShell.Header hiddenFrom="sm" className={classes.mobileHeader}>
        <Burger opened={navOpened} onClick={nav.toggle} color="#132033" size="sm" aria-label="Buka menu" />
        <span className={classes.mobileName}>{businessName}</span>
      </AppShell.Header>

      <AppShell.Navbar className={classes.rail}>
        <div className={classes.railBrand}>
          <span className={classes.railName}>{businessName}</span>
          <span className={classes.railRole}>Admin Kyu</span>
        </div>
        <nav className={classes.railNav} aria-label="Menu admin">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={nav.close}
              className={({ isActive }) => (isActive ? `${classes.railLink} ${classes.railLinkActive}` : classes.railLink)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={classes.railFoot}>
          <span className={classes.railUser}>{user.name}</span>
          <button type="button" className={classes.railSignOut} onClick={signOut}>
            Keluar
          </button>
        </div>
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>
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
      </AppShell.Main>
    </AppShell>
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
