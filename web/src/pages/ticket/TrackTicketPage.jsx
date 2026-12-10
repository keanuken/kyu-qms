import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { io } from 'socket.io-client'
import { announce, isAudioAllowed, unlockAudio } from '../tv/announce.js'
import { ACTIVE_STATUSES, getJson } from './data.js'
import { Brand, Notice, TicketSign } from './parts.jsx'
import styles from './ticket.module.css'

const POLL_MS = 30000
const timeFormat = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' })

export default function TrackTicketPage() {
  const { publicId } = useParams()
  const [ticket, setTicket] = useState(null)
  const [settings, setSettings] = useState(null)
  const [missing, setMissing] = useState(false)
  const [connected, setConnected] = useState(true)
  const [soundOn, setSoundOn] = useState(() => isAudioAllowed())
  const [flashId, setFlashId] = useState(0)
  const previousStatus = useRef(null)
  const settingsRef = useRef(null)

  const load = useCallback(async () => {
    try {
      setTicket(await getJson(`/tickets/track/${publicId}`))
      setMissing(false)
    } catch (error) {
      if (error.status === 404) setMissing(true)
    }
  }, [publicId])

  useEffect(() => {
    getJson('/settings').then((value) => {
      settingsRef.current = value
      setSettings(value)
    }, () => {})
    load()

    let reloadTimer = null
    const socket = io()
    socket.on('connect', () => {
      setConnected(true)
      load()
    })
    socket.on('disconnect', () => setConnected(false))
    socket.on('settings.updated', ({ settings: value }) => {
      settingsRef.current = value
      setSettings(value)
    })
    socket.onAny((event) => {
      if (!event.startsWith('ticket.')) return
      clearTimeout(reloadTimer)
      reloadTimer = setTimeout(load, 300)
    })
    // Cadangan kalau koneksi realtime diputus jaringan seluler tanpa pemberitahuan.
    const poll = setInterval(load, POLL_MS)

    return () => {
      clearTimeout(reloadTimer)
      clearInterval(poll)
      socket.close()
    }
  }, [load])

  // Saat status berubah menjadi dipanggil: kedip, getar, dan bunyi bila diizinkan.
  useEffect(() => {
    if (!ticket) return
    const wasCalled = previousStatus.current === 'called'
    previousStatus.current = ticket.status
    if (ticket.status !== 'called' || wasCalled) return

    setFlashId((value) => value + 1)
    if (navigator.vibrate) navigator.vibrate([400, 200, 400])
    const setting = settingsRef.current
    if (setting && isAudioAllowed()) {
      announce({
        code: ticket.code,
        servicePointName: ticket.servicePointName,
        template: setting.ttsTemplate,
        lang: setting.ttsVoice,
        engine: setting.ttsEngine,
        numberStyle: setting.ttsNumberStyle,
      })
    }
  }, [ticket])

  useEffect(() => {
    if (!ticket) return
    document.title =
      ticket.status === 'called' ? `Dipanggil: ${ticket.code}` : `${ticket.code} · ${settings?.businessName ?? 'Antrian'}`
  }, [ticket, settings])

  function enableSound() {
    unlockAudio()
    setSoundOn(true)
  }

  if (missing) {
    return (
      <main className={styles.page}>
        <Brand settings={settings} />
        <Notice
          title="Nomor tidak ditemukan"
          action={
            <Link className={styles.noticeButton} to="/ambil">
              Ambil nomor antrian
            </Link>
          }
        >
          Tautan ini mungkin salah ketik atau sudah tidak berlaku.
        </Notice>
      </main>
    )
  }

  if (!ticket) {
    return (
      <main className={styles.page}>
        <Brand settings={settings} />
        <p className={styles.hint}>Memuat nomor Anda…</p>
      </main>
    )
  }

  const called = ticket.status === 'called'
  const active = ACTIVE_STATUSES.includes(ticket.status)
  const flashClass = called && flashId > 0 ? (flashId % 2 ? styles.flashOdd : styles.flashEven) : ''

  return (
    <main className={styles.page}>
      <div className={styles.topRow}>
        <Brand settings={settings} />
        {!connected && <span className={styles.offline}>Menyambung ulang</span>}
      </div>

      <TicketSign ticket={ticket} flashClass={flashClass} heading />

      {ticket.status === 'waiting' && (
        <p className={styles.hint}>Halaman ini berubah sendiri saat nomor Anda dipanggil. Biarkan tetap terbuka.</p>
      )}
      {called && <p className={styles.hint}>Silakan menuju {ticket.servicePointName} sekarang.</p>}

      {ticket.status === 'waiting' && !soundOn && (
        <button type="button" className={styles.textButton} onClick={enableSound}>
          Bunyikan HP saat nomor saya dipanggil
        </button>
      )}
      {!active && (
        <Link className={styles.primaryButton} to="/ambil">
          Ambil nomor baru
        </Link>
      )}

      <p className={styles.footnote}>Diambil pukul {timeFormat.format(new Date(ticket.createdAt))}</p>
    </main>
  )
}
