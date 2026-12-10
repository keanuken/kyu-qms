import { useCallback, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { Arrow } from '../../shared/Arrow.jsx'
import { useFitText } from '../../shared/useFitText.js'
import { QrCode } from './QrCode.jsx'
import styles from './KioskPage.module.css'

const RETRY_MS = 5000
const REFRESH_MS = 60000
// Cukup lama untuk membuka kamera HP dan memindai QR, cukup singkat supaya orang berikutnya tidak melihat nomor orang lain.
const RESULT_MS = 30000
const FORM_IDLE_MS = 60000
// Chrome 49 belum punya pointer events, jadi sentuhan dan klik didengar terpisah.
const ACTIVITY_EVENTS = ['touchstart', 'mousedown', 'keydown']

const timeFormat = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' })

async function request(path, options) {
  let response
  try {
    response = await fetch(`/api/v1${path}`, options)
  } catch {
    throw new Error('Kiosk tidak terhubung ke server. Silakan minta nomor ke petugas.')
  }
  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const details = payload?.error?.details?.map((item) => item.message).join('. ')
    throw new Error(details || payload?.error?.message || 'Server sedang bermasalah. Silakan minta nomor ke petugas.')
  }
  return payload.data
}

const isPortrait = () => window.innerHeight > window.innerWidth
const resultCodeMax = () => window.innerHeight * (isPortrait() ? 0.2 : 0.3)

function waitingText(count) {
  if (!count) return 'Belum ada yang menunggu'
  return `${count} orang menunggu`
}

function closedText(service) {
  if (service.openAt && service.closeAt) return `Tutup. Buka pukul ${service.openAt}–${service.closeAt}`
  return 'Sedang tutup'
}

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(timer)
  }, [])
  return now
}

// Garis fokus hanya muncul saat kiosk dipakai dengan keyboard; setelah disentuh, tombol yang tadi disentuh tidak perlu bergaris.
function useKeyboardMode() {
  const [keyboard, setKeyboard] = useState(false)
  useEffect(() => {
    const onKey = () => setKeyboard(true)
    const onTouch = () => setKeyboard(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onTouch)
    window.addEventListener('mousedown', onTouch)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('mousedown', onTouch)
    }
  }, [])
  return keyboard
}

function useKioskData() {
  const [settings, setSettings] = useState(null)
  const [services, setServices] = useState(null)
  const [waiting, setWaiting] = useState({})
  const [failed, setFailed] = useState(false)
  const [connected, setConnected] = useState(true)
  const retryRef = useRef(null)

  const loadWaiting = useCallback(async () => {
    try {
      const board = await request('/display')
      setWaiting(Object.fromEntries(board.services.map((service) => [service.id, service.waiting])))
    } catch {
      // Jumlah menunggu hanya pelengkap; layanan tetap bisa disentuh tanpa angka ini.
    }
  }, [])

  const load = useCallback(async () => {
    clearTimeout(retryRef.current)
    try {
      const [setting, list] = await Promise.all([request('/settings'), request('/services')])
      setSettings(setting)
      setServices(list)
      setFailed(false)
      loadWaiting()
    } catch {
      setFailed(true)
      retryRef.current = setTimeout(load, RETRY_MS)
    }
  }, [loadWaiting])

  useEffect(() => {
    load()
    // Jam buka layanan berubah seiring waktu, jadi daftar layanan dimuat ulang berkala.
    const refresh = setInterval(load, REFRESH_MS)
    let reloadTimer = null
    const socket = io()
    socket.on('connect', () => {
      setConnected(true)
      loadWaiting()
    })
    socket.on('disconnect', () => setConnected(false))
    socket.on('settings.updated', ({ settings: value }) => setSettings(value))
    socket.onAny((event) => {
      if (!event.startsWith('ticket.')) return
      clearTimeout(reloadTimer)
      reloadTimer = setTimeout(loadWaiting, 300)
    })
    return () => {
      clearInterval(refresh)
      clearTimeout(reloadTimer)
      clearTimeout(retryRef.current)
      socket.close()
    }
  }, [load, loadWaiting])

  return { settings, services, waiting, failed, connected }
}

function Sign({ className = '', faceClassName = '', children }) {
  return (
    <div className={`${styles.sign} ${className}`}>
      <div className={`${styles.signFace} ${faceClassName}`}>{children}</div>
    </div>
  )
}

function Notice({ title, children, onClose }) {
  return (
    <div className={styles.notice} role="alert">
      <div className={styles.noticeText}>
        <p className={styles.noticeTitle}>{title}</p>
        <p className={styles.noticeBody}>{children}</p>
      </div>
      {onClose && (
        <button type="button" className={styles.noticeButton} onClick={onClose}>
          Tutup
        </button>
      )}
    </div>
  )
}

export default function KioskPage() {
  const { settings, services, waiting, failed, connected } = useKioskData()
  const keyboard = useKeyboardMode()
  const now = useClock()
  const [selectedId, setSelectedId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (settings) document.title = `Ambil antrian · ${settings.businessName}`
  }, [settings])

  // Pesan gagal di layar awal hilang sendiri, supaya orang berikutnya tidak mengira kiosk sedang rusak.
  useEffect(() => {
    if (!error || selectedId) return undefined
    const timer = setTimeout(() => setError(null), 20000)
    return () => clearTimeout(timer)
  }, [error, selectedId])

  const reset = useCallback(() => {
    setSelectedId(null)
    setResult(null)
    setError(null)
  }, [])

  async function take(service, attributes = {}) {
    if (busyId) return
    setBusyId(service.id)
    setError(null)
    try {
      const ticket = await request('/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceId: service.id, source: 'kiosk', attributes }),
      })
      setSelectedId(null)
      setResult({ ticket, service })
    } catch (takeError) {
      setError(takeError.message)
    } finally {
      setBusyId(null)
    }
  }

  function pick(service) {
    if (busyId) return
    if (service.formFields.length > 0) {
      setError(null)
      setSelectedId(service.id)
    } else {
      take(service)
    }
  }

  const selected = services?.find((service) => service.id === selectedId)
  const pageClass = `${styles.page} ${keyboard ? styles.keyboard : ''}`

  if (!settings || !services) {
    return (
      <main className={pageClass}>
        <div className={styles.boot}>
          <Sign className={styles.bootSign}>
            <p className={styles.bootTitle}>{failed ? 'Server Kyu belum terhubung' : 'Memuat layanan'}</p>
            {failed && <p className={styles.bootText}>Mencoba lagi setiap 5 detik. Sementara itu, silakan minta nomor ke petugas.</p>}
          </Sign>
        </div>
      </main>
    )
  }

  return (
    // Tekan lama di layar sentuh membuka menu konteks browser; di kiosk menu itu hanya membingungkan.
    <main className={pageClass} onContextMenu={(event) => event.preventDefault()}>
      <header className={styles.top}>
        <div className={styles.brand}>
          {settings.logoUrl && <img className={styles.logo} src={settings.logoUrl} alt="" />}
          <span className={styles.business}>{settings.businessName}</span>
        </div>
        {!connected && <span className={styles.offline}>Koneksi terputus, menyambung ulang…</span>}
        <span className={styles.time}>{timeFormat.format(now)}</span>
      </header>

      {result ? (
        <ResultView ticket={result.ticket} service={result.service} onDone={reset} />
      ) : selected ? (
        <FieldsView
          service={selected}
          busy={busyId === selected.id}
          error={error}
          onBack={reset}
          onSubmit={(attributes) => take(selected, attributes)}
        />
      ) : (
        <ServiceBoard
          services={services}
          waiting={waiting}
          busyId={busyId}
          error={error}
          onPick={pick}
          onCloseError={() => setError(null)}
        />
      )}

      <footer className={styles.foot}>
        <span className={styles.credit}>Antrian oleh Kyu</span>
      </footer>
    </main>
  )
}

function ServiceBoard({ services, waiting, busyId, error, onPick, onCloseError }) {
  if (services.length === 0) {
    return (
      <div className={styles.boot}>
        <Sign className={styles.bootSign}>
          <p className={styles.bootTitle}>Antrian belum dibuka</p>
          <p className={styles.bootText}>Silakan tanyakan ke petugas.</p>
        </Sign>
      </div>
    )
  }

  // Sampai tiga layanan, rambu dibuat selebar mungkin dalam satu kolom; lebih dari itu dua kolom di layar landscape.
  const boardClass = `${styles.board} ${services.length <= 3 ? styles.boardFew : ''}`

  return (
    <section className={styles.body} aria-labelledby="kiosk-title">
      <h1 id="kiosk-title" className={styles.title}>
        Sentuh layanan yang Anda tuju
      </h1>
      {error && (
        <Notice title="Nomor belum keluar" onClose={onCloseError}>
          {error}
        </Notice>
      )}
      <ul className={boardClass}>
        {services.map((service) => {
          const busy = busyId === service.id
          return (
            <li key={service.id} className={styles.boardItem}>
              {service.isOpenNow ? (
                <button
                  type="button"
                  className={styles.serviceSign}
                  onClick={() => onPick(service)}
                  disabled={Boolean(busyId)}
                  aria-busy={busy || undefined}
                >
                  <span className={styles.serviceFace}>
                    <span className={styles.plate}>{service.prefix}</span>
                    <span className={styles.serviceText}>
                      <span className={styles.serviceName}>{service.name}</span>
                      <span className={styles.serviceMeta}>
                        {busy ? 'Mengambil nomor…' : waitingText(waiting[service.id])}
                      </span>
                    </span>
                    <Arrow className={styles.serviceArrow} />
                  </span>
                </button>
              ) : (
                <div className={`${styles.serviceSign} ${styles.serviceClosed}`}>
                  <span className={styles.serviceFace}>
                    <span className={styles.plate}>{service.prefix}</span>
                    <span className={styles.serviceText}>
                      <span className={styles.serviceName}>{service.name}</span>
                      <span className={styles.serviceMeta}>{closedText(service)}</span>
                    </span>
                  </span>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function useIdleReset(ms, onIdle) {
  useEffect(() => {
    let timer = setTimeout(onIdle, ms)
    const restart = () => {
      clearTimeout(timer)
      timer = setTimeout(onIdle, ms)
    }
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, restart))
    return () => {
      clearTimeout(timer)
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, restart))
    }
  }, [ms, onIdle])
}

function CheckIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.5 8.5l3 3 6-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FieldsView({ service, busy, error, onBack, onSubmit }) {
  const [values, setValues] = useState({})
  const [problems, setProblems] = useState({})
  // Orang yang pergi di tengah isian tidak meninggalkan datanya untuk orang berikutnya.
  useIdleReset(FORM_IDLE_MS, onBack)

  function setValue(key, value) {
    setValues((previous) => ({ ...previous, [key]: value }))
    setProblems((previous) => ({ ...previous, [key]: null }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const found = {}
    const attributes = {}
    for (const field of service.formFields) {
      const value = String(values[field.key] ?? '').trim()
      if (value === '') {
        if (field.required) found[field.key] = `${field.label} wajib diisi.`
        continue
      }
      if (field.type === 'number') {
        if (!Number.isFinite(Number(value))) found[field.key] = `${field.label} diisi angka saja.`
        else attributes[field.key] = Number(value)
      } else {
        attributes[field.key] = value
      }
    }
    setProblems(found)
    const first = service.formFields.find((field) => found[field.key])
    if (first) {
      document.getElementById(`kiosk-field-${first.key}`)?.focus()
      return
    }
    onSubmit(attributes)
  }

  return (
    <form className={styles.body} onSubmit={handleSubmit} noValidate>
      <div className={styles.formHead}>
        <button type="button" className={styles.backButton} onClick={onBack}>
          <Arrow className={styles.backArrow} />
          Kembali
        </button>
        <Sign className={styles.chosen}>
          <span className={styles.chosenRow}>
            <span className={styles.plate}>{service.prefix}</span>
            <span className={styles.chosenName}>{service.name}</span>
          </span>
        </Sign>
      </div>

      <h1 className={styles.title}>Lengkapi data berikut</h1>

      <div className={styles.fields}>
        {service.formFields.map((field) => (
          <FieldControl
            key={field.key}
            field={field}
            value={values[field.key] ?? ''}
            problem={problems[field.key]}
            onChange={(value) => setValue(field.key, value)}
          />
        ))}
      </div>

      {error && <Notice title="Nomor belum keluar">{error}</Notice>}

      <div className={styles.formActions}>
        <button type="submit" className={styles.primaryButton} disabled={busy}>
          {busy ? 'Mengambil nomor…' : 'Ambil nomor'}
        </button>
      </div>
    </form>
  )
}

function FieldControl({ field, value, problem, onChange }) {
  const id = `kiosk-field-${field.key}`
  const problemId = `${id}-problem`
  const label = (
    <>
      {field.label}
      {!field.required && <span className={styles.optional}> (boleh dikosongkan)</span>}
    </>
  )

  if (field.type === 'select') {
    return (
      <fieldset className={styles.field} aria-describedby={problem ? problemId : undefined}>
        <legend className={styles.label}>{label}</legend>
        <div className={styles.options}>
          {field.options.map((option, index) => {
            const chosen = value === option
            return (
              <button
                key={option}
                id={index === 0 ? id : undefined}
                type="button"
                className={`${styles.option} ${chosen ? styles.optionChosen : ''}`}
                aria-pressed={chosen}
                onClick={() => onChange(chosen && !field.required ? '' : option)}
              >
                {chosen && <CheckIcon className={styles.optionCheck} />}
                {option}
              </button>
            )
          })}
        </div>
        {problem && (
          <p id={problemId} className={styles.problem}>
            {problem}
          </p>
        )}
      </fieldset>
    )
  }

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={`${styles.input} ${problem ? styles.inputInvalid : ''}`}
        // Chrome 49 belum mengenal inputmode; type="number" yang memunculkan papan angka di layar sentuh.
        type={field.type === 'number' ? 'number' : 'text'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? problemId : undefined}
        autoComplete="off"
      />
      {problem && (
        <p id={problemId} className={styles.problem}>
          {problem}
        </p>
      )}
    </div>
  )
}

function ResultView({ ticket, service, onDone }) {
  const code = useFitText(ticket.code, resultCodeMax)
  const [secondsLeft, setSecondsLeft] = useState(RESULT_MS / 1000)
  const ahead = ticket.position - 1
  const trackUrl = `${window.location.origin}/lacak/${ticket.publicId}`

  useEffect(() => {
    const started = Date.now()
    const timer = setInterval(() => {
      const left = Math.ceil((RESULT_MS - (Date.now() - started)) / 1000)
      if (left <= 0) onDone()
      else setSecondsLeft(left)
    }, 1000)
    return () => clearInterval(timer)
  }, [onDone])

  return (
    <section className={styles.body} aria-labelledby="kiosk-result-title">
      <div className={styles.result}>
        <Sign className={styles.ticketSign}>
          <h1 id="kiosk-result-title" className={styles.ticketLabel}>
            Nomor antrian Anda
          </h1>
          <div className={styles.codeBox} ref={code.boxRef}>
            <p className={styles.code} ref={code.textRef}>
              {ticket.code}
            </p>
          </div>
          <p className={styles.ticketService}>{service.name}</p>
          <div className={styles.ticketStatus} aria-live="polite">
            {ahead <= 0 ? (
              <p className={styles.aheadNext}>Anda berikutnya</p>
            ) : (
              <p className={styles.aheadRow}>
                <span className={styles.aheadCount}>{ahead}</span>
                <span className={styles.aheadLabel}>orang di depan Anda</span>
              </p>
            )}
            <p className={styles.ticketHint}>Ingat atau foto nomor ini, lalu perhatikan layar TV.</p>
          </div>
        </Sign>

        <div className={styles.track}>
          <QrCode className={styles.qr} value={trackUrl} label={`QR untuk memantau nomor ${ticket.code} di HP`} />
          <div className={styles.trackText}>
            <p className={styles.trackTitle}>Pantau dari HP</p>
            <p className={styles.trackBody}>Pindai dengan kamera HP. Halamannya memberi tahu saat nomor Anda dipanggil.</p>
          </div>
        </div>
      </div>

      <div className={styles.resultActions}>
        <button type="button" className={styles.primaryButton} onClick={onDone}>
          Selesai
        </button>
        <p className={styles.countdown}>Layar kembali ke awal dalam {secondsLeft} detik.</p>
      </div>
    </section>
  )
}
