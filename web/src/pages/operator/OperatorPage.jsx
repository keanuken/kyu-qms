import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Center, Loader, Menu, Paper, Stack, Text, Title, UnstyledButton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { Link } from 'react-router'
import { io } from 'socket.io-client'
import { RequireUser, useAuth } from '../../app/auth.jsx'
import { request, useResource } from '../../app/api.js'
import { PrefixPlate } from '../../app/PrefixPlate.jsx'
import { TicketPanel } from './TicketPanel.jsx'
import { NewTicketDrawer } from './NewTicketDrawer.jsx'
import classes from './operator.module.css'

const COUNTER_KEY = 'kyu.servicePointId'

// Pelanggan tanpa nama ditandai dari mana nomornya diambil.
const SOURCE_LABELS = { qr: 'Lewat QR', kiosk: 'Lewat kiosk', staff: 'Dari petugas', card: 'Kartu antrian', api: 'Lewat API' }

export default function OperatorPage() {
  return <RequireUser>{(user) => <OperatorDesk user={user} />}</RequireUser>
}

function OperatorDesk({ user }) {
  const settings = useResource('/settings')
  const points = useResource('/service-points')
  const services = useResource('/services')
  const [counterId, setCounterId] = useState(() => Number(localStorage.getItem(COUNTER_KEY)) || null)

  const activePoints = (points.data ?? []).filter((point) => point.isActive)
  const point = activePoints.find((item) => item.id === counterId) ?? (activePoints.length === 1 ? activePoints[0] : null)

  function choose(id) {
    if (id) localStorage.setItem(COUNTER_KEY, String(id))
    else localStorage.removeItem(COUNTER_KEY)
    setCounterId(id)
  }

  const businessName = settings.data?.businessName ?? ''
  let body
  if (points.loading) {
    body = (
      <Center py={80}>
        <Loader size="sm" />
      </Center>
    )
  } else if (points.error) {
    body = (
      <Alert color="red" variant="light" title="Data loket gagal dimuat">
        {points.error.message}
      </Alert>
    )
  } else if (!point) {
    body = <CounterPicker points={activePoints} user={user} onChoose={choose} />
  } else {
    body = <Desk point={point} services={services.data ?? []} />
  }

  return (
    <div className={classes.page}>
      <TopBar
        businessName={businessName}
        point={point}
        user={user}
        canSwitch={activePoints.length > 1}
        onSwitch={() => choose(null)}
        services={services.data ?? []}
      />
      <main className={classes.main}>{body}</main>
    </div>
  )
}

function TopBar({ businessName, point, user, canSwitch, onSwitch, services }) {
  const { signOut } = useAuth()
  const [drawerOpened, drawer] = useDisclosure(false)

  return (
    <header className={classes.topBar}>
      <div className={classes.topTitle}>
        <span className={classes.business}>{businessName}</span>
        <span className={classes.counterName}>{point ? point.name : 'Pilih loket'}</span>
      </div>
      <div className={classes.topActions}>
        {point && (
          <Button variant="default" onClick={drawer.open}>
            Ambil nomor
          </Button>
        )}
        <Menu position="bottom-end" width={240}>
          <Menu.Target>
            <Button variant="default">Pengaturan</Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>
              {user.name}, {user.role === 'admin' ? 'Admin' : 'Petugas'}
            </Menu.Label>
            {user.role === 'admin' && (
              <Menu.Item component={Link} to="/admin">
                Buka dashboard admin
              </Menu.Item>
            )}
            {canSwitch && point && <Menu.Item onClick={onSwitch}>Ganti loket</Menu.Item>}
            <Menu.Divider />
            <Menu.Item onClick={signOut}>Keluar</Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>
      <NewTicketDrawer opened={drawerOpened} onClose={drawer.close} services={services} />
    </header>
  )
}

function CounterPicker({ points, user, onChoose }) {
  if (points.length === 0) {
    return (
      <Paper withBorder radius="md" p="xl" maw={520} mx="auto">
        <Title order={1} fz={24}>
          Belum ada loket
        </Title>
        <Text c="dimmed" mt={6}>
          Loket adalah tempat petugas memanggil: meja, kasir, ruang, atau bay.{' '}
          {user.role === 'admin' ? 'Tambahkan dulu di dashboard admin.' : 'Minta admin menambahkannya.'}
        </Text>
        {user.role === 'admin' && (
          <Button component={Link} to="/admin/loket" mt="md">
            Tambah loket
          </Button>
        )}
      </Paper>
    )
  }

  return (
    <div className={classes.picker}>
      <Title order={1} fz={26}>
        Anda melayani di loket mana?
      </Title>
      <Text c="dimmed" mt={4} mb="lg">
        Pilihan ini diingat di perangkat ini. Bisa diganti dari menu Pengaturan.
      </Text>
      <Stack gap="sm">
        {points.map((point) => (
          <UnstyledButton key={point.id} className={classes.pickerItem} onClick={() => onChoose(point.id)}>
            <span className={classes.pickerName}>{point.name}</span>
            <span className={classes.plateRow}>
              {point.services.length ? (
                point.services.map((service) => <PrefixPlate key={service.id} prefix={service.prefix} />)
              ) : (
                <Text size="sm" c="dimmed">
                  Belum punya layanan
                </Text>
              )}
            </span>
          </UnstyledButton>
        ))}
      </Stack>
    </div>
  )
}

function useDeskData(point) {
  const [state, setState] = useState({ active: null, waiting: [], doneCount: 0, loading: true, error: null })
  const [connected, setConnected] = useState(true)
  const serviceKey = point.services.map((service) => service.id).join(',')

  const load = useCallback(async () => {
    try {
      const serviceIds = serviceKey.split(',').map(Number)
      const [mine, waiting] = await Promise.all([
        request(`/tickets?servicePointId=${point.id}&limit=500`),
        request('/tickets?status=waiting&limit=500'),
      ])
      setState({
        active: mine.data.find((ticket) => ticket.status === 'called' || ticket.status === 'serving') ?? null,
        waiting: waiting.data.filter((ticket) => serviceIds.includes(ticket.serviceId)),
        doneCount: mine.data.filter((ticket) => ticket.status === 'done').length,
        loading: false,
        error: null,
      })
    } catch (error) {
      setState((previous) => ({ ...previous, loading: false, error }))
    }
  }, [point.id, serviceKey])

  useEffect(() => {
    let timer = null
    const socket = io()
    socket.on('connect', () => {
      setConnected(true)
      load()
    })
    socket.on('disconnect', () => setConnected(false))
    // Event dari loket lain juga mengubah daftar menunggu, jadi semua event tiket memicu muat ulang.
    socket.onAny((event) => {
      if (!event.startsWith('ticket.')) return
      clearTimeout(timer)
      timer = setTimeout(load, 200)
    })
    load()
    return () => {
      clearTimeout(timer)
      socket.close()
    }
  }, [load])

  return { ...state, connected, reload: load }
}

// Menit sejak diambil, diperbarui tiap 30 detik tanpa memuat ulang data.
function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(timer)
  }, [])
  return now
}

function Desk({ point, services }) {
  const desk = useDeskData(point)
  const now = useNow()

  if (desk.loading) {
    return (
      <Center py={80}>
        <Loader size="sm" />
      </Center>
    )
  }

  return (
    <div className={classes.desk}>
      <div className={classes.panelColumn}>
        {!desk.connected && (
          <Alert variant="light" color="gray" mb="sm">
            Koneksi ke server terputus, menyambung ulang…
          </Alert>
        )}
        {desk.error && (
          <Alert color="red" variant="light" mb="sm">
            {desk.error.message}
          </Alert>
        )}
        <TicketPanel
          point={point}
          ticket={desk.active}
          waitingCount={desk.waiting.length}
          services={services}
          onChanged={desk.reload}
        />
        <Text size="sm" c="dimmed" mt="sm">
          Selesai hari ini di {point.name}: {desk.doneCount}
        </Text>
      </div>
      <WaitingList tickets={desk.waiting} showService={point.services.length > 1} now={now} />
    </div>
  )
}

function WaitingList({ tickets, showService, now }) {
  const minutes = (ticket) => Math.max(0, Math.floor((now - new Date(ticket.createdAt).getTime()) / 60000))

  return (
    <section className={classes.waiting} aria-labelledby="waiting-title">
      <div className={classes.waitingHead}>
        <h2 id="waiting-title" className={classes.sectionTitle}>
          Menunggu
        </h2>
        <span className={classes.waitingCount}>{tickets.length}</span>
      </div>
      {tickets.length === 0 ? (
        <Text size="sm" c="dimmed" p="md">
          Belum ada yang menunggu. Nomor baru muncul di sini otomatis.
        </Text>
      ) : (
        <ol className={classes.waitingList}>
          {tickets.map((ticket, index) => (
            <li key={ticket.id} className={index === 0 ? `${classes.waitingRow} ${classes.waitingNext}` : classes.waitingRow}>
              <span className={classes.waitingCode}>{ticket.code}</span>
              <span className={classes.waitingWho}>
                <span className={classes.waitingName}>{ticket.customerName ?? SOURCE_LABELS[ticket.source] ?? 'Tanpa nama'}</span>
                {showService && <span className={classes.waitingService}>{ticket.service?.name}</span>}
              </span>
              {index === 0 && <span className={classes.nextTag}>Berikutnya</span>}
              <span className={classes.waitingTime}>{minutes(ticket)} mnt</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
