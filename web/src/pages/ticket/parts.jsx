import { Arrow } from '../../shared/Arrow.jsx'
import { useFitText } from '../../shared/useFitText.js'
import { ACTIVE_STATUSES } from './data.js'
import styles from './ticket.module.css'

// Kode dibuat sebesar mungkin di lebar rambu, tapi tidak lebih dari sepertiga lebar layar.
const codeMax = () => Math.min(window.innerWidth * 0.3, 168)
const pointMax = () => Math.min(window.innerWidth * 0.1, 44)
const pointMin = () => 26

function WaitingStatus({ position }) {
  const ahead = position - 1
  if (ahead <= 0) return <p className={styles.statusBig}>Anda berikutnya</p>
  return (
    <p className={styles.aheadRow}>
      <span className={styles.aheadCount}>{ahead}</span>
      <span className={styles.aheadLabel}>orang di depan Anda</span>
    </p>
  )
}

function Destination({ name }) {
  const fit = useFitText(name, pointMax, pointMin)
  return (
    <div className={styles.destination} ref={fit.boxRef}>
      <Arrow className={styles.destinationArrow} />
      <span className={styles.destinationName} ref={fit.textRef}>
        {name}
      </span>
    </div>
  )
}

const CLOSED_TEXT = {
  done: 'Selesai dilayani. Terima kasih sudah menunggu.',
  skipped: 'Nomor ini dilewati karena tidak ada saat dipanggil. Silakan hubungi petugas.',
  transferred: 'Nomor ini dipindah ke layanan lain. Tanyakan nomor baru Anda ke petugas.',
}


export function Sign({ className = '', faceClassName = '', children }) {
  return (
    <div className={`${styles.sign} ${className}`}>
      <div className={`${styles.signFace} ${faceClassName}`}>{children}</div>
    </div>
  )
}

export function Brand({ settings }) {
  if (!settings) return <div className={styles.brand} />
  return (
    <header className={styles.brand}>
      {settings.logoUrl && <img className={styles.logo} src={settings.logoUrl} alt="" />}
      <span className={styles.businessName}>{settings.businessName}</span>
    </header>
  )
}

export function Notice({ title, children, action }) {
  return (
    <div className={styles.notice} role="alert">
      {title && <p className={styles.noticeTitle}>{title}</p>}
      {children && <p className={styles.noticeText}>{children}</p>}
      {action}
    </div>
  )
}

// Rambu nomor milik pelanggan. Sama persis di /lacak dan di /ambil saat HP ini masih punya tiket aktif.
export function TicketSign({ ticket, flashClass = '', heading = false }) {
  const CodeTag = heading ? 'h1' : 'p'
  const code = useFitText(ticket.code, codeMax)
  const called = ticket.status === 'called'
  const active = ACTIVE_STATUSES.includes(ticket.status)

  return (
    <Sign className={flashClass} faceClassName={called ? styles.calling : active ? '' : styles.faceClosed}>
      <div className={styles.codeBox} ref={code.boxRef}>
        <CodeTag className={styles.code} ref={code.textRef}>
          {ticket.code}
        </CodeTag>
      </div>
      <p className={styles.serviceLine}>{ticket.serviceName}</p>

      <div className={styles.statusArea} aria-live="polite">
        {ticket.status === 'waiting' && <WaitingStatus position={ticket.position} />}
        {called && (
          <>
            <span className={styles.tagCalling}>Dipanggil</span>
            <Destination name={ticket.servicePointName} />
          </>
        )}
        {ticket.status === 'serving' && (
          <>
            <span className={styles.tagServing}>Sedang dilayani</span>
            <p className={styles.statusMedium}>di {ticket.servicePointName}</p>
          </>
        )}
        {!active && <p className={styles.statusMedium}>{CLOSED_TEXT[ticket.status]}</p>}
      </div>
    </Sign>
  )
}
