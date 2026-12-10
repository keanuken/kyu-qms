import { useCallback, useEffect, useState } from 'react'
import { Alert, Button, Center, Loader, Paper, Stack, Text, Title, UnstyledButton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { Link, Navigate, useOutletContext } from 'react-router'
import { io } from 'socket.io-client'
import { request } from '../../app/api.js'
import { lastOpenedPoint } from '../../app/AppFrame.jsx'
import { PrefixPlate } from '../../app/PrefixPlate.jsx'
import { TicketPanel } from './TicketPanel.jsx'
import { NewTicketDrawer } from './NewTicketDrawer.jsx'
import classes from './operator.module.css'

// Pelanggan tanpa nama ditandai dari mana nomornya diambil.
const SOURCE_LABELS = { qr: 'Lewat QR', kiosk: 'Lewat kiosk', staff: 'Dari petugas', card: 'Kartu antrian', api: 'Lewat API' }

// Tab loket diatur AppFrame. Semua loket yang terbuka tetap hidup di belakang (tersembunyi),
// jadi pindah tab terasa instan seperti tab browser dan data tiap loket tidak dimuat ulang.
export default function OperatorPage() {
  const { user, points, activePoints, services, tabs, currentId, openPoint } = useOutletContext()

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
  } else if (!currentId) {
    if (tabs.length > 0) {
      const last = lastOpenedPoint()
      return <Navigate to={`/petugas/${tabs.includes(last) ? last : tabs[0]}`} replace />
    }
    body = <CounterPicker points={activePoints} user={user} onChoose={openPoint} />
  } else {
    const deskIds = tabs.includes(currentId) ? tabs : [...tabs, currentId]
    const current = activePoints.find((point) => point.id === currentId)
    body = (
      <>
        {!current && <MissingPoint />}
        {deskIds.map((id) => {
          const point = activePoints.find((item) => item.id === id)
          if (!point) return null
          return (
            <div key={id} hidden={id !== currentId}>
              <Desk point={point} services={services.data ?? []} active={id === currentId} />
            </div>
          )
        })}
      </>
    )
  }

  return <main className={classes.main}>{body}</main>
}

function MissingPoint() {
  return (
    <Paper withBorder radius="md" p="xl" maw={520} mx="auto">
      <Title order={1} fz={24}>
        Loket ini tidak ada
      </Title>
      <Text c="dimmed" mt={6}>
        Loket mungkin sudah dihapus atau dinonaktifkan admin. Buka loket lain lewat tombol + di bar atas.
      </Text>
    </Paper>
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
          {user.role === 'admin' ? 'Tambahkan dulu di tab Admin.' : 'Minta admin menambahkannya.'}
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
        Loket yang dipilih terbuka sebagai tab di bar atas. Melayani lebih dari satu loket? Buka loket lain lewat tombol +.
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

function Desk({ point, services, active }) {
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
          active={active}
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
      <WaitingList
        tickets={desk.waiting}
        showService={point.services.length > 1}
        now={now}
        services={services}
      />
    </div>
  )
}

function WaitingList({ tickets, showService, now, services }) {
  const [drawerOpened, drawer] = useDisclosure(false)
  const minutes = (ticket) => Math.max(0, Math.floor((now - new Date(ticket.createdAt).getTime()) / 60000))

  return (
    <section className={classes.waiting}>
      <div className={classes.waitingHead}>
        <h2 className={classes.sectionTitle}>
          Menunggu <span className={classes.waitingCount}>{tickets.length}</span>
        </h2>
        {/* Untuk pelanggan tanpa HP: nomor dibuatkan petugas dan langsung masuk daftar ini. */}
        <Button variant="default" size="xs" onClick={drawer.open}>
          Ambil nomor
        </Button>
      </div>
      <NewTicketDrawer opened={drawerOpened} onClose={drawer.close} services={services} />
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
