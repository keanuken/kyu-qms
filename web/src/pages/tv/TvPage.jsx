import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { announce, isAudioAllowed, unlockAudio } from './announce.js'
import { useFitText } from '../../shared/useFitText.js'
import { Arrow } from '../../shared/Arrow.jsx'
import styles from './TvPage.module.css'

const CALL_EVENTS = ['ticket.called', 'ticket.recalled']
const FLASH_MS = 10000
const RETRY_MS = 5000
// Tanpa suara, tiap panggilan tetap ditahan sebentar di rambu utama supaya tidak ada yang terlewat.
const SILENT_HOLD_MS = 4000
// Unduhan suara yang menggantung tidak boleh membuat antrian panggilan macet.
const CALL_TIMEOUT_MS = 20000

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const timeFormat = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' })
const dateFormat = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })

async function getJson(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} → ${response.status}`)
  return (await response.json()).data
}

const vmin = () => Math.min(window.innerWidth, window.innerHeight) / 100


const codeMax = () => window.innerHeight * 0.34
const pointMax = () => vmin() * 10.5
const pointMin = () => vmin() * 6

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(timer)
  }, [])
  return now
}

function Sign({ className, calling, children }) {
  return (
    <div className={`${styles.sign} ${className ?? ''}`}>
      <div className={`${styles.signFace} ${calling ? styles.calling : ''}`}>{children}</div>
    </div>
  )
}

function PreviousCalls({ items }) {
  if (items.length === 0) return null
  return (
    <div className={styles.previous}>
      <span className={styles.previousLabel}>Sebelumnya</span>
      {items.map((item) => (
        <span key={`${item.code}-${item.calledAt}`} className={styles.previousItem}>
          <span className={styles.previousCode}>{item.code}</span>
          <Arrow className={styles.previousArrow} />
          {item.servicePoint}
        </span>
      ))}
    </div>
  )
}

function HeroSign({ call, calling, flashId, previous, waiting }) {
  const code = useFitText(call?.code ?? '', codeMax)
  const destination = useFitText(call?.servicePointName ?? '', pointMax, pointMin)

  if (!call) {
    return (
      <Sign className={styles.hero}>
        <div className={styles.heroIdle}>
          <span className={styles.heroDash} />
          <p className={styles.heroIdleTitle}>Belum ada panggilan</p>
          <p className={styles.heroIdleNote}>
            {waiting > 0 ? 'Mohon tunggu, nomor Anda akan dipanggil.' : 'Silakan ambil nomor antrian.'}
          </p>
        </div>
        <PreviousCalls items={previous} />
      </Sign>
    )
  }

  // Dua nama animasi yang sama isinya dipakai bergantian supaya kedipan mulai ulang di setiap panggilan.
  const flashClass = flashId ? (flashId % 2 ? styles.flashOdd : styles.flashEven) : ''

  return (
    <Sign className={`${styles.hero} ${flashClass}`} calling={calling}>
      <div className={styles.heroCodeBox} ref={code.boxRef}>
        <span className={styles.heroCode} ref={code.textRef}>
          {call.code}
        </span>
      </div>
      <div className={styles.heroDirection}>
        <Arrow className={styles.heroArrow} />
        <div className={styles.heroPointBox} ref={destination.boxRef}>
          <span className={styles.heroPoint} ref={destination.textRef}>
            {call.servicePointName ?? 'Loket'}
          </span>
        </div>
      </div>
      {call.serviceName && <p className={styles.heroService}>{call.serviceName}</p>}
      <PreviousCalls items={previous} />
    </Sign>
  )
}

function PointSign({ point }) {
  const ticket = point.ticket
  const calling = ticket?.status === 'called'

  return (
    <Sign className={styles.point} calling={calling}>
      <span className={styles.pointName}>{point.name}</span>
      {ticket ? (
        <div className={styles.pointBody}>
          <span className={styles.pointCode}>{ticket.code}</span>
          <span className={calling ? styles.tagCalling : styles.tagServing}>{calling ? 'Dipanggil' : 'Dilayani'}</span>
        </div>
      ) : (
        <span className={styles.pointIdle}>Belum ada</span>
      )}
    </Sign>
  )
}

// Papan loket: dipakai saat rambu per loket tidak muat, misalnya bengkel dengan banyak bay.
function PointBoard({ points }) {
  return (
    <Sign className={styles.board}>
      <h2 className={styles.waitingTitle}>Loket</h2>
      <ul className={styles.boardList}>
        {points.map((point) => {
          const ticket = point.ticket
          const calling = ticket?.status === 'called'
          return (
            <li key={point.id} className={styles.boardRow}>
              <span className={styles.boardName}>{point.name}</span>
              {ticket ? (
                <>
                  <span className={`${styles.boardCode} ${calling ? styles.boardCodeCalling : ''}`}>{ticket.code}</span>
                  <span className={calling ? styles.tagCalling : styles.tagServing}>{calling ? 'Dipanggil' : 'Dilayani'}</span>
                </>
              ) : (
                <span className={styles.boardIdle}>Belum ada</span>
              )}
            </li>
          )
        })}
      </ul>
    </Sign>
  )
}

const MAX_FIT_LEVEL = 3

function overflows(side) {
  // Layar berdiri: kolom samping tidak boleh memakan lebih dari separuh layar, supaya nomor utama tetap besar.
  if (window.innerHeight > window.innerWidth) return side.offsetHeight > window.innerHeight * 0.45
  if (side.scrollHeight > side.clientHeight + 1) return true
  return Array.prototype.some.call(side.children, (child) => child.scrollHeight > child.clientHeight + 1)
}

// Jumlah loket dan layanan berbeda di tiap usaha, jadi kolom samping dipadatkan bertahap sampai muat:
// 0 rambu per loket, 1 papan loket, 2 papan dan daftar menunggu lebih rapat, 3 papan loket dua kolom.
function useSideFit(layoutKey, startLevel) {
  const sideRef = useRef(null)
  const [fit, setFit] = useState({ key: '', level: 0 })
  const [viewport, setViewport] = useState(() => `${window.innerWidth}x${window.innerHeight}`)
  const [fontsReady, setFontsReady] = useState(false)
  const key = `${layoutKey}|${viewport}|${fontsReady}`
  const level = Math.max(startLevel, fit.key === key ? fit.level : 0)

  useEffect(() => {
    const onResize = () => setViewport(`${window.innerWidth}x${window.innerHeight}`)
    window.addEventListener('resize', onResize)
    if (document.fonts) document.fonts.ready.then(() => setFontsReady(true))
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Diukur sebelum layar digambar, jadi tingkat yang tidak muat tidak pernah terlihat.
  useLayoutEffect(() => {
    const side = sideRef.current
    if (!side || level >= MAX_FIT_LEVEL) return
    if (overflows(side)) setFit({ key, level: level + 1 })
  })

  return { sideRef, level }
}

function WaitingSign({ services }) {
  return (
    <Sign className={styles.waiting}>
      <h2 className={styles.waitingTitle}>Menunggu</h2>
      <ul className={styles.waitingList}>
        {services.map((service) => (
          <li key={service.id} className={styles.waitingRow}>
            <span className={styles.prefix}>{service.prefix}</span>
            <span className={styles.waitingName}>{service.name}</span>
            <span className={styles.waitingCount}>{service.waiting}</span>
            <span className={styles.waitingUnit}>orang</span>
          </li>
        ))}
      </ul>
    </Sign>
  )
}

export default function TvPage() {
  const [display, setDisplay] = useState(null)
  const [settings, setSettings] = useState(null)
  const [failed, setFailed] = useState(false)
  const [connected, setConnected] = useState(true)
  const [flash, setFlash] = useState(null)
  const [pendingCodes, setPendingCodes] = useState([])
  const [soundOn, setSoundOn] = useState(false)
  const settingsRef = useRef(null)
  const soundOnRef = useRef(false)
  const flashCountRef = useRef(0)
  const now = useClock()
  const pointCount = display?.servicePoints.length ?? 0
  // Mulai 5 loket langsung pakai papan: rambu per loket memanjang saat loket mulai melayani,
  // dan layar TV tidak boleh berganti bentuk di tengah hari hanya karena loket mulai sibuk.
  const { sideRef, level } = useSideFit(`${pointCount}-${display?.services.length ?? 0}`, pointCount > 4 ? 1 : 0)

  const load = useCallback(async () => {
    try {
      const [board, setting] = await Promise.all([getJson('/api/v1/display'), getJson('/api/v1/settings')])
      settingsRef.current = setting
      setDisplay(board)
      setSettings(setting)
      setFailed(false)
    } catch {
      setFailed(true)
      setTimeout(load, RETRY_MS)
    }
  }, [])

  useEffect(() => {
    load()
    if (isAudioAllowed()) {
      soundOnRef.current = true
      setSoundOn(true)
    }

    let reloadTimer = null
    let flashTimer = null
    let closed = false
    // Rambu utama mengikuti suara: panggilan berikutnya baru tampil saat suaranya mulai, jadi tulisan
    // dan suara tidak pernah berbeda walau beberapa loket memanggil bersamaan.
    const pending = []
    let current = null

    function playNext() {
      if (closed) return
      const previousCall = current
      current = pending.shift() ?? null
      setPendingCodes(pending.map((item) => item.code))
      if (!current) {
        const shown = Date.now() - previousCall.startedAt
        flashTimer = setTimeout(() => setFlash(null), Math.max(0, FLASH_MS - shown))
        return
      }

      clearTimeout(flashTimer)
      current.startedAt = Date.now()
      flashCountRef.current += 1
      setFlash({
        id: flashCountRef.current,
        code: current.code,
        servicePointName: current.servicePointName,
        serviceName: current.serviceName,
      })

      const setting = settingsRef.current
      const finished =
        soundOnRef.current && setting
          ? announce({
              code: current.code,
              servicePointName: current.servicePointName,
              template: setting.ttsTemplate,
              lang: setting.ttsVoice,
              engine: setting.ttsEngine,
              numberStyle: setting.ttsNumberStyle,
            })
          : wait(SILENT_HOLD_MS)
      Promise.race([finished.catch(() => {}), wait(CALL_TIMEOUT_MS)]).then(playNext)
    }

    function enqueueCall(ticket) {
      // Panggilan yang sama (panggil ulang ditekan lagi, atau dua event untuk tiket dan loket yang sama)
      // cukup diumumkan sekali selama masih antri atau sedang diucapkan.
      const key = `${ticket.id}-${ticket.servicePointId}`
      if (current?.key === key || pending.some((item) => item.key === key)) return
      pending.push({
        key,
        code: ticket.code,
        servicePointName: ticket.servicePointName,
        serviceName: ticket.serviceName,
      })
      if (current) setPendingCodes(pending.map((item) => item.code))
      else playNext()
    }

    const socket = io()

    socket.on('connect', () => {
      setConnected(true)
      load()
    })
    socket.on('disconnect', () => setConnected(false))
    // Pengaturan baru (misalnya sumber suara) harus berlaku di panggilan berikutnya, bukan setelah TV dimuat ulang.
    socket.on('settings.updated', ({ settings: value }) => {
      settingsRef.current = value
      setSettings(value)
    })
    socket.onAny((event, payload) => {
      if (!event.startsWith('ticket.')) return
      // Beberapa event bisa datang hampir bersamaan (transfer = 2 event), cukup muat ulang sekali.
      clearTimeout(reloadTimer)
      reloadTimer = setTimeout(load, 150)

      if (CALL_EVENTS.includes(event) && payload?.ticket) enqueueCall(payload.ticket)
    })

    return () => {
      closed = true
      clearTimeout(reloadTimer)
      clearTimeout(flashTimer)
      socket.close()
    }
  }, [load])

  function enableSound() {
    unlockAudio()
    soundOnRef.current = true
    setSoundOn(true)
  }

  useEffect(() => {
    if (soundOn) return undefined
    // Remote TV mengirim Enter/OK sebagai keydown, bukan klik.
    window.addEventListener('keydown', enableSound)
    return () => window.removeEventListener('keydown', enableSound)
  }, [soundOn])

  if (!display || !settings) {
    return (
      <main className={styles.page}>
        <div className={styles.boot}>
          <Sign className={styles.bootSign}>
            <p className={styles.emptyTitle}>{failed ? 'Server Kyu belum terhubung' : 'Memuat antrian'}</p>
            {failed && <p className={styles.emptyText}>Mencoba lagi setiap 5 detik. Pastikan komputer Kyu menyala.</p>}
          </Sign>
        </div>
      </main>
    )
  }

  // Rambu utama hanya menampilkan tiket yang masih di loket (dipanggil atau dilayani). Setelah selesai
  // atau dilewati, rambu kembali kosong walau masih ada yang menunggu.
  const activeCodes = display.servicePoints.filter((point) => point.ticket).map((point) => point.ticket.code)
  const latest = display.recentCalls.find((item) => activeCodes.includes(item.code))
  const heroBase = flash ?? (latest && { code: latest.code, servicePointName: latest.servicePoint })
  const waitingTotal = display.services.reduce((sum, service) => sum + service.waiting, 0)
  const heroTicket = heroBase && display.servicePoints.find((point) => point.ticket?.code === heroBase.code)?.ticket
  const heroCall = heroBase && { ...heroBase, serviceName: heroBase.serviceName ?? heroTicket?.serviceName }
  const heroCalling = Boolean(flash) || heroTicket?.status === 'called'
  // Panggilan yang belum diumumkan jangan muncul di "Sebelumnya" lebih dulu.
  const previous = display.recentCalls
    .filter((item) => item.code !== heroCall?.code && !pendingCodes.includes(item.code))
    .slice(0, 3)
  // Satu loket saja: rambu loket hanya mengulang rambu utama, jadi tidak ditampilkan.
  const showPoints = display.servicePoints.length > 1
  const compactPoints = display.servicePoints.length > 2
  const sideClass = [
    styles.side,
    showPoints ? '' : styles.sideSolo,
    level >= 2 ? styles.sideTight : '',
    level >= 3 ? styles.boardTwo : '',
  ].join(' ')

  return (
    <main className={`${styles.page} ${soundOn ? styles.hideCursor : ''}`}>
      <header className={styles.top}>
        <div className={styles.brand}>
          {settings.logoUrl && <img className={styles.logo} src={settings.logoUrl} alt="" />}
          <h1 className={styles.business}>{settings.businessName}</h1>
        </div>
        {!connected && <span className={styles.offline}>Koneksi terputus, menyambung ulang…</span>}
        <div className={styles.clock}>
          <span className={styles.time}>{timeFormat.format(now)}</span>
          <span className={styles.date}>{dateFormat.format(now)}</span>
        </div>
      </header>

      <div className={styles.body}>
        <HeroSign call={heroCall} calling={heroCalling} flashId={flash?.id} previous={previous} waiting={waitingTotal} />
        {(showPoints || display.services.length > 0) && (
          <div className={sideClass} ref={sideRef}>
            {showPoints && level >= 1 && <PointBoard points={display.servicePoints} />}
            {showPoints && level === 0 && (
              <div className={`${styles.points} ${compactPoints ? styles.pointsCompact : ''}`}>
                {display.servicePoints.map((point) => (
                  <PointSign key={point.id} point={point} />
                ))}
              </div>
            )}
            {display.services.length > 0 && <WaitingSign services={display.services} />}
          </div>
        )}
      </div>

      <footer className={styles.foot}>
        {!soundOn && (
          <button type="button" className={styles.soundButton} onClick={enableSound}>
            Tekan OK atau klik untuk menyalakan suara
          </button>
        )}
        <span className={styles.credit}>Antrian oleh Kyu</span>
      </footer>
    </main>
  )
}
