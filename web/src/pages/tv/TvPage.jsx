import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { announce, isAudioAllowed, unlockAudio } from './announce.js'
import styles from './TvPage.module.css'

const CALL_EVENTS = ['ticket.called', 'ticket.recalled']
const FLASH_MS = 10000
const RETRY_MS = 5000

const timeFormat = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' })
const dateFormat = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })

async function getJson(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} → ${response.status}`)
  return (await response.json()).data
}

function Arrow({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 80" aria-hidden="true">
      <path d="M4 30h70V6l44 34-44 34V50H4z" fill="currentColor" />
    </svg>
  )
}

const vmin = () => Math.min(window.innerWidth, window.innerHeight) / 100

// Teks dibuat sebesar mungkin (sampai maxSize) tanpa melebihi lebar kotaknya.
// Kalau tetap tidak muat di minSize, teks boleh turun ke baris berikutnya.
function useFitText(text, maxSize, minSize = () => 0) {
  const boxRef = useRef(null)
  const textRef = useRef(null)

  useLayoutEffect(() => {
    function fit() {
      const box = boxRef.current
      const node = textRef.current
      if (!box || !node) return
      node.style.whiteSpace = 'nowrap'
      node.style.fontSize = '100px'
      const fitted = (box.clientWidth / node.scrollWidth) * 100
      const size = Math.min(maxSize(), fitted)
      const floor = minSize()
      node.style.whiteSpace = size < floor ? 'normal' : 'nowrap'
      node.style.fontSize = `${Math.floor(Math.max(size, floor))}px`
    }
    fit()
    // Ukuran ulang setelah font selesai dimuat, karena lebar huruf berubah.
    if (document.fonts) document.fonts.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [text, maxSize, minSize])

  return { boxRef, textRef }
}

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

function HeroSign({ call, calling, flashId, previous }) {
  const code = useFitText(call?.code ?? '', codeMax)
  const destination = useFitText(call?.servicePointName ?? '', pointMax, pointMin)

  if (!call) {
    return (
      <Sign className={styles.hero}>
        <div className={styles.heroEmpty}>
          <p className={styles.emptyTitle}>Belum ada panggilan</p>
          <p className={styles.emptyText}>Silakan ambil nomor antrian.</p>
        </div>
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
      {previous.length > 0 && (
        <div className={styles.previous}>
          <span className={styles.previousLabel}>Sebelumnya</span>
          {previous.map((item) => (
            <span key={`${item.code}-${item.calledAt}`} className={styles.previousItem}>
              <span className={styles.previousCode}>{item.code}</span>
              <Arrow className={styles.previousArrow} />
              {item.servicePoint}
            </span>
          ))}
        </div>
      )}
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
  const [soundOn, setSoundOn] = useState(false)
  const settingsRef = useRef(null)
  const soundOnRef = useRef(false)
  const flashCountRef = useRef(0)
  const now = useClock()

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
    const socket = io()

    socket.on('connect', () => {
      setConnected(true)
      load()
    })
    socket.on('disconnect', () => setConnected(false))
    socket.onAny((event, payload) => {
      if (!event.startsWith('ticket.')) return
      // Beberapa event bisa datang hampir bersamaan (transfer = 2 event), cukup muat ulang sekali.
      clearTimeout(reloadTimer)
      reloadTimer = setTimeout(load, 150)

      if (!CALL_EVENTS.includes(event) || !payload?.ticket) return
      const { ticket } = payload
      flashCountRef.current += 1
      setFlash({
        id: flashCountRef.current,
        code: ticket.code,
        servicePointName: ticket.servicePointName,
        serviceName: ticket.serviceName,
      })
      clearTimeout(flashTimer)
      flashTimer = setTimeout(() => setFlash(null), FLASH_MS)

      const setting = settingsRef.current
      if (soundOnRef.current && setting) {
        announce({
          code: ticket.code,
          servicePointName: ticket.servicePointName,
          template: setting.ttsTemplate,
          lang: setting.ttsVoice,
        })
      }
    })

    return () => {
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

  const latest = display.recentCalls[0]
  const heroBase = flash ?? (latest && { code: latest.code, servicePointName: latest.servicePoint })
  const heroTicket = heroBase && display.servicePoints.find((point) => point.ticket?.code === heroBase.code)?.ticket
  const heroCall = heroBase && { ...heroBase, serviceName: heroBase.serviceName ?? heroTicket?.serviceName }
  const heroCalling = Boolean(flash) || heroTicket?.status === 'called'
  const previous = display.recentCalls.filter((item) => item.code !== heroCall?.code).slice(0, 3)
  // Satu loket saja: rambu loket hanya mengulang rambu utama, jadi tidak ditampilkan.
  const showPoints = display.servicePoints.length > 1
  const compactPoints = display.servicePoints.length > 2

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
        <HeroSign call={heroCall} calling={heroCalling} flashId={flash?.id} previous={previous} />
        {(showPoints || display.services.length > 0) && (
          <div className={`${styles.side} ${showPoints ? '' : styles.sideSolo}`}>
            {showPoints && (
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
