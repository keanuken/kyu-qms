import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Arrow } from '../../shared/Arrow.jsx'
import { unlockAudio } from '../tv/announce.js'
import { ACTIVE_STATUSES, getJson, lastTicket, postJson, rememberTicket } from './data.js'
import { Brand, Notice, Sign, TicketSign } from './parts.jsx'
import styles from './ticket.module.css'

function waitingText(count) {
  if (!count) return 'Belum ada yang menunggu'
  return `${count} orang menunggu`
}

function closedText(service) {
  if (service.openAt && service.closeAt) return `Tutup. Ambil nomor pukul ${service.openAt}–${service.closeAt}`
  return 'Sedang tutup'
}

// Sama dengan aturan server: 08xx, +62xx, atau 62xx, 10 sampai 15 digit setelah dirapikan.
function phoneProblem(value) {
  const compact = value.trim().split(' ').join('').split('-').join('')
  if (compact === '') return null
  const digits = compact.startsWith('+') ? compact.slice(1) : compact
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits
  const allDigits = [...normalized].every((char) => char >= '0' && char <= '9')
  if (!allDigits || normalized.length < 10 || normalized.length > 15) {
    return 'Nomor WhatsApp belum benar. Tulis seperti 0812 3456 7890, atau kosongkan.'
  }
  return null
}

export default function TakeTicketPage() {
  const [settings, setSettings] = useState(null)
  const [services, setServices] = useState(null)
  const [waiting, setWaiting] = useState({})
  const [loadError, setLoadError] = useState(null)
  const [existing, setExisting] = useState(null)
  const [showList, setShowList] = useState(true)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    getJson('/settings').then(setSettings, () => {})
    getJson('/services').then(setServices, setLoadError)
    getJson('/display').then(
      (board) => setWaiting(Object.fromEntries(board.services.map((service) => [service.id, service.waiting]))),
      () => {},
    )

    const saved = lastTicket()
    if (saved?.publicId) {
      getJson(`/tickets/track/${saved.publicId}`).then((ticket) => {
        if (!ACTIVE_STATUSES.includes(ticket.status)) return
        setExisting({ ...ticket, publicId: saved.publicId })
        setShowList(false)
      }, () => {})
    }
  }, [])

  useEffect(() => {
    if (settings) document.title = `Ambil antrian · ${settings.businessName}`
  }, [settings])

  const selected = services?.find((service) => service.id === selectedId)

  return (
    <main className={styles.page}>
      <Brand settings={settings} />

      {selected ? (
        <TicketForm service={selected} onBack={() => setSelectedId(null)} />
      ) : (
        <>
          {existing && (
            <>
              <h1 className={styles.title}>Nomor Anda hari ini</h1>
              <TicketSign ticket={existing} />
              <Link className={styles.primaryButton} to={`/lacak/${existing.publicId}`}>
                Pantau nomor ini
              </Link>
              {!showList && (
                <button type="button" className={styles.textButton} onClick={() => setShowList(true)}>
                  Ambil nomor lain untuk orang lain
                </button>
              )}
            </>
          )}

          {showList && (
            <>
              {existing ? (
                <h2 className={`${styles.title} ${styles.titleSecond}`}>Ambil nomor antrian</h2>
              ) : (
                <h1 className={styles.title}>Ambil nomor antrian</h1>
              )}
              <ServiceList services={services} waiting={waiting} loadError={loadError} onPick={setSelectedId} />
            </>
          )}
        </>
      )}
    </main>
  )
}

function ServiceList({ services, waiting, loadError, onPick }) {
  if (loadError) {
    return (
      <Notice
        title="Daftar layanan gagal dimuat"
        action={
          <button type="button" className={styles.noticeButton} onClick={() => window.location.reload()}>
            Muat ulang
          </button>
        }
      >
        {loadError.message}
      </Notice>
    )
  }
  if (!services) return <p className={styles.hint}>Memuat layanan…</p>
  if (services.length === 0) {
    return <Notice title="Belum ada layanan">Antrian belum dibuka. Silakan tanyakan ke petugas.</Notice>
  }

  return (
    <>
      <p className={styles.lead}>Pilih layanan yang Anda tuju.</p>
      <ul className={styles.serviceList}>
        {services.map((service) => (
          <li key={service.id} className={styles.serviceItem}>
            {service.isOpenNow ? (
              <button type="button" className={styles.serviceButton} onClick={() => onPick(service.id)}>
                <span className={styles.serviceFace}>
                  <span className={styles.plate}>{service.prefix}</span>
                  <span className={styles.serviceText}>
                    <span className={styles.serviceName}>{service.name}</span>
                    <span className={styles.serviceMeta}>{waitingText(waiting[service.id])}</span>
                  </span>
                  <Arrow className={styles.serviceArrow} />
                </span>
              </button>
            ) : (
              <div className={`${styles.serviceButton} ${styles.serviceClosed}`}>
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
        ))}
      </ul>
    </>
  )
}

function inputClass(error) {
  return error ? `${styles.input} ${styles.inputInvalid}` : styles.input
}

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} className={styles.fieldError}>
      {message}
    </p>
  )
}

function FieldInput({ field, value, error, onChange }) {
  const id = `field-${field.key}`
  const errorId = `${id}-error`
  const invalidProps = error ? { 'aria-invalid': true, 'aria-describedby': errorId } : {}
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {field.label}
        {!field.required && <span className={styles.optional}> (opsional)</span>}
      </label>
      {field.type === 'select' ? (
        <select id={id} className={inputClass(error)} value={value} onChange={onChange} {...invalidProps}>
          <option value="">Pilih…</option>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          className={inputClass(error)}
          type="text"
          inputMode={field.type === 'number' ? 'numeric' : undefined}
          value={value}
          onChange={onChange}
          {...invalidProps}
        />
      )}
      <FieldError id={errorId} message={error} />
    </div>
  )
}

function TicketForm({ service, onBack }) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [attributes, setAttributes] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})

  // Diperiksa di HP dulu, supaya pelanggan dengan sinyal lemah tidak menunggu jawaban server untuk salah ketik.
  function validate() {
    const problems = {}
    const phoneMessage = phoneProblem(phone)
    if (phoneMessage) problems.phone = phoneMessage
    for (const field of service.formFields) {
      const value = String(attributes[field.key] ?? '').trim()
      if (field.required && value === '') problems[field.key] = `${field.label} wajib diisi.`
      else if (field.type === 'number' && value !== '' && !Number.isFinite(Number(value))) {
        problems[field.key] = `${field.label} diisi angka saja.`
      }
    }
    return problems
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const problems = validate()
    setFieldErrors(problems)
    const firstProblem = Object.keys(problems)[0]
    if (firstProblem) {
      document.getElementById(firstProblem === 'phone' ? 'customer-phone' : `field-${firstProblem}`)?.focus()
      return
    }
    // Membuka izin suara selagi masih ada sentuhan pengguna, supaya halaman lacak bisa berbunyi saat dipanggil.
    unlockAudio()
    setSubmitting(true)
    setError(null)

    const filled = {}
    for (const field of service.formFields) {
      const value = attributes[field.key]
      if (value === undefined || String(value).trim() === '') continue
      filled[field.key] = field.type === 'number' ? Number(value) : String(value).trim()
    }
    const body = { serviceId: service.id, source: 'qr', attributes: filled }
    if (name.trim()) body.customerName = name.trim()
    if (phone.trim()) body.customerPhone = phone.trim()

    try {
      const ticket = await postJson('/tickets', body)
      rememberTicket(ticket)
      navigate(`/lacak/${ticket.publicId}`)
    } catch (submitError) {
      setError(submitError.message)
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Sign className={styles.chosen}>
        <div className={styles.chosenRow}>
          <span className={styles.plate}>{service.prefix}</span>
          <span className={styles.chosenName}>{service.name}</span>
        </div>
      </Sign>
      <button type="button" className={styles.textButton} onClick={onBack}>
        Ganti layanan
      </button>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="customer-name">
          Nama <span className={styles.optional}>(opsional)</span>
        </label>
        <input
          id="customer-name"
          className={styles.input}
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="customer-phone">
          Nomor WhatsApp <span className={styles.optional}>(opsional)</span>
        </label>
        <input
          id="customer-phone"
          className={inputClass(fieldErrors.phone)}
          aria-invalid={fieldErrors.phone ? true : undefined}
          aria-describedby={fieldErrors.phone ? 'customer-phone-error' : 'customer-phone-hint'}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08xx xxxx xxxx"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
        {fieldErrors.phone ? (
          <FieldError id="customer-phone-error" message={fieldErrors.phone} />
        ) : (
          <p id="customer-phone-hint" className={styles.fieldHint}>
            Dipakai petugas untuk menghubungi Anda bila perlu.
          </p>
        )}
      </div>

      {service.formFields.map((field) => (
        <FieldInput
          key={field.key}
          field={field}
          value={attributes[field.key] ?? ''}
          error={fieldErrors[field.key]}
          onChange={(event) => setAttributes((previous) => ({ ...previous, [field.key]: event.target.value }))}
        />
      ))}

      {error && <Notice title="Nomor belum didapat">{error}</Notice>}

      <button type="submit" className={styles.primaryButton} disabled={submitting}>
        {submitting ? 'Mengambil nomor…' : 'Ambil nomor'}
      </button>
    </form>
  )
}
