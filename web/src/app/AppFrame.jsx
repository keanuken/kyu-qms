import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Button, Center, Loader, Menu, UnstyledButton } from '@mantine/core'
import { NavLink, Outlet, useLocation, useMatch, useNavigate } from 'react-router'
import { io } from 'socket.io-client'
import { useAuth } from './auth.jsx'
import { request, useResource } from './api.js'
import classes from './AppFrame.module.css'

const TABS_KEY = 'kyu.openServicePoints'
// Loket terakhir yang dibuka. Kunci ini sudah dipakai versi sebelumnya untuk satu loket saja.
const LAST_KEY = 'kyu.servicePointId'

function readTabs() {
  try {
    const saved = JSON.parse(localStorage.getItem(TABS_KEY))
    if (Array.isArray(saved)) return saved.filter(Number.isInteger)
  } catch {
    // Isi rusak: mulai lagi dari loket terakhir.
  }
  const last = Number(localStorage.getItem(LAST_KEY))
  return last ? [last] : []
}

export function lastOpenedPoint() {
  return Number(localStorage.getItem(LAST_KEY)) || null
}

// Jumlah menunggu per layanan untuk angka di setiap tab, diperbarui setiap ada event tiket.
function useBoard() {
  const [board, setBoard] = useState(null)
  useEffect(() => {
    let timer = null
    const load = () => request('/display').then((payload) => setBoard(payload.data), () => {})
    const socket = io()
    socket.on('connect', load)
    socket.onAny((event) => {
      if (!event.startsWith('ticket.')) return
      clearTimeout(timer)
      timer = setTimeout(load, 300)
    })
    load()
    return () => {
      clearTimeout(timer)
      socket.close()
    }
  }, [])
  return board
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

// Bingkai yang sama untuk petugas dan admin: satu bar atas berisi tab loket seperti tab browser,
// ditambah tab Admin yang disematkan untuk akun admin.
export function AppFrame({ user }) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const deskMatch = useMatch('/petugas/:pointId')
  const currentId = deskMatch ? Number(deskMatch.params.pointId) || null : null
  const section = location.pathname.startsWith('/admin') ? 'admin' : 'petugas'

  const settings = useResource('/settings')
  const points = useResource('/service-points')
  const services = useResource('/services')
  const board = useBoard()
  const [tabs, setTabs] = useState(readTabs)

  const activePoints = (points.data ?? []).filter((point) => point.isActive)
  const pointsReady = Boolean(points.data)
  const openTabs = pointsReady ? tabs.filter((id) => activePoints.some((point) => point.id === id)) : tabs
  const tabPoints = openTabs.map((id) => activePoints.find((point) => point.id === id)).filter(Boolean)
  const closedPoints = activePoints.filter((point) => !openTabs.includes(point.id))

  // Loket atau layanan bisa baru saja diubah di tab Admin, jadi dimuat ulang saat kembali ke loket.
  const { reload: reloadPoints } = points
  const { reload: reloadServices } = services
  const previousSection = useRef(section)
  useEffect(() => {
    if (previousSection.current !== section && section === 'petugas') {
      reloadPoints()
      reloadServices()
    }
    previousSection.current = section
  }, [section, reloadPoints, reloadServices])

  // Membuka /petugas/:id dari alamat atau bookmark juga membuka tabnya. Hanya sekali per alamat,
  // supaya tab yang baru ditutup tidak terbuka lagi sebelum alamatnya sempat berpindah.
  const handledId = useRef(null)
  useEffect(() => {
    if (!currentId || currentId === handledId.current || !pointsReady) return
    handledId.current = currentId
    if (!activePoints.some((point) => point.id === currentId)) return
    localStorage.setItem(LAST_KEY, String(currentId))
    setTabs((previous) => (previous.includes(currentId) ? previous : [...previous, currentId]))
  }, [currentId, pointsReady, activePoints])

  // Di HP tab bisa lebih lebar dari layar: tab yang aktif selalu digeser ke tempat yang terlihat.
  const tabsRef = useRef(null)
  useEffect(() => {
    const active = tabsRef.current?.querySelector('[aria-current="page"]')
    // Seluruh tab digeser, termasuk tombol tutupnya, bukan hanya tautannya.
    if (active) active.closest(`.${classes.tab}`).scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [location.pathname, openTabs.length])

  useEffect(() => {
    localStorage.setItem(TABS_KEY, JSON.stringify(openTabs))
  }, [openTabs])

  const openPoint = useCallback(
    (id) => {
      setTabs((previous) => (previous.includes(id) ? previous : [...previous, id]))
      navigate(`/petugas/${id}`)
    },
    [navigate],
  )

  function closePoint(id) {
    const index = openTabs.indexOf(id)
    const rest = openTabs.filter((item) => item !== id)
    setTabs(rest)
    if (id !== currentId) return
    navigate(rest.length ? `/petugas/${rest[Math.min(index, rest.length - 1)]}` : '/petugas', { replace: true })
  }

  function waitingFor(point) {
    if (!board) return null
    return point.services.reduce(
      (total, service) => total + (board.services.find((item) => item.id === service.id)?.waiting ?? 0),
      0,
    )
  }

  const calledAt = (point) => board?.servicePoints.find((item) => item.id === point.id)?.ticket?.status === 'called'

  return (
    <div className={classes.frame}>
      <header className={classes.bar}>
        <span className={classes.business}>{settings.data?.businessName}</span>

        <nav className={classes.tabs} aria-label="Tab kerja" ref={tabsRef}>
          {user.role === 'admin' && (
            <>
              <NavLink
                to="/admin"
                className={({ isActive }) => `${classes.tab} ${classes.tabLink} ${classes.tabPinned} ${isActive ? classes.tabActive : ''}`}
              >
                Admin
              </NavLink>
              {(tabPoints.length > 0 || closedPoints.length > 0) && <span className={classes.divider} aria-hidden="true" />}
            </>
          )}

          {tabPoints.map((point) => {
            const active = point.id === currentId
            const waiting = waitingFor(point)
            const called = calledAt(point)
            return (
              <div key={point.id} className={`${classes.tab} ${active ? classes.tabActive : ''}`}>
                <NavLink to={`/petugas/${point.id}`} className={classes.tabLink}>
                  {called && <span className={classes.calledDot} aria-hidden="true" />}
                  <span className={classes.tabName}>{point.name}</span>
                  {/* Selalu ada sejak awal, supaya lebar tab tidak berubah saat angka selesai dimuat. */}
                  <span
                    className={classes.tabCount}
                    aria-label={waiting === null ? undefined : `${waiting} menunggu${called ? ', ada yang dipanggil' : ''}`}
                  >
                    {waiting ?? '–'}
                  </span>
                </NavLink>
                <button
                  type="button"
                  className={classes.tabClose}
                  aria-label={`Tutup tab ${point.name}`}
                  onClick={() => closePoint(point.id)}
                >
                  <CloseIcon />
                </button>
              </div>
            )
          })}

          {closedPoints.length > 0 && (
            <Menu position="bottom-start" width={260} withinPortal>
              <Menu.Target>
                <UnstyledButton className={classes.tabAdd} aria-label="Buka tab loket lain">
                  <PlusIcon />
                  {tabPoints.length === 0 ? 'Buka loket' : 'Loket'}
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Buka sebagai tab baru</Menu.Label>
                {closedPoints.map((point) => (
                  <Menu.Item key={point.id} onClick={() => openPoint(point.id)}>
                    {point.name}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>
          )}
        </nav>

        <div className={classes.user}>
          <span className={classes.userName}>{user.name}</span>
          <Button variant="default" size="xs" onClick={signOut}>
            Keluar
          </Button>
        </div>
      </header>

      <Suspense
        fallback={
          <Center py={80}>
            <Loader size="sm" />
          </Center>
        }
      >
        <Outlet context={{ user, settings, points, activePoints, services, tabs: openTabs, currentId, openPoint }} />
      </Suspense>
    </div>
  )
}
