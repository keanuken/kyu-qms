import { Anchor, Button, Group, QRCode, Stack, Text } from '@mantine/core'
import { Link } from 'react-router'
import { useResource } from '../../app/api.js'
import { PageHeader, PrefixPlate, ResourceState } from './parts.jsx'
import classes from './admin.module.css'

const DEFAULT_BUSINESS_NAME = 'Kyu'

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function joinNames(names) {
  return new Intl.ListFormat('id', { type: 'conjunction' }).format(names)
}

const TICKET_GROUPS = [
  { statuses: ['waiting'], label: 'menunggu' },
  { statuses: ['called', 'serving'], label: 'sedang dilayani' },
  { statuses: ['done'], label: 'selesai' },
  { statuses: ['skipped'], label: 'dilewati' },
  { statuses: ['transferred'], label: 'dipindah layanan' },
]

function todaySummary(tickets) {
  if (tickets.length === 0) return 'Belum ada tiket hari ini.'
  const parts = TICKET_GROUPS.map((group) => ({
    ...group,
    count: tickets.filter((ticket) => group.statuses.includes(ticket.status)).length,
  }))
    .filter((group) => group.count > 0)
    .map((group) => `${group.count} ${group.label}`)
  return `Hari ini ${tickets.length} tiket: ${joinNames(parts)}.`
}

function WarnIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M8 3.5v5.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="8" cy="12.4" r="1.4" fill="currentColor" />
    </svg>
  )
}

function buildStops({ settings, services, servicePoints, users }) {
  const activeServices = services.filter((service) => service.isActive)
  const activePoints = servicePoints.filter((point) => point.isActive)
  const idlePoints = activePoints.filter((point) => point.services.length === 0)
  const servedIds = new Set(activePoints.flatMap((point) => point.services.map((service) => service.id)))
  const unservedServices = activeServices.filter((service) => !servedIds.has(service.id))
  const pointProblems = idlePoints.length > 0 || (activePoints.length > 0 && unservedServices.length > 0)
  const operators = users.filter((user) => user.isActive && user.role === 'operator')
  const hasIdentity = settings.businessName !== DEFAULT_BUSINESS_NAME || Boolean(settings.logoUrl)

  return [
    {
      title: 'Usaha',
      done: hasIdentity,
      to: '/admin/pengaturan',
      actionOpen: 'Isi nama usaha',
      summary: hasIdentity ? (
        <Text>
          {settings.businessName}
          {settings.logoUrl ? ', dengan logo.' : ', belum ada logo.'}
        </Text>
      ) : (
        <Text c="dimmed">Nama usaha masih bawaan “Kyu”. Nama ini tampil di layar TV dan tiket pelanggan.</Text>
      ),
    },
    {
      title: 'Layanan',
      done: activeServices.length > 0,
      to: '/admin/layanan',
      actionOpen: 'Tambah layanan',
      summary:
        activeServices.length > 0 ? (
          <Group gap="xs" wrap="wrap">
            {activeServices.map((service) => (
              <span key={service.id} className={classes.serviceChip}>
                <PrefixPlate prefix={service.prefix} />
                {service.name}
              </span>
            ))}
          </Group>
        ) : (
          <Text c="dimmed">Layanan menentukan huruf depan nomor antrian, misalnya A untuk Umum dan B untuk Konsultasi.</Text>
        ),
    },
    {
      title: 'Loket',
      // Loket dianggap beres hanya kalau semua loket aktif bisa memanggil dan semua layanan aktif ada yang melayani.
      done: activePoints.length > idlePoints.length && !pointProblems,
      attention: pointProblems,
      to: '/admin/loket',
      actionOpen: pointProblems ? 'Atur layanan loket' : 'Tambah loket',
      summary: (
        <Stack gap={4}>
          {activePoints.length > 0 ? (
            <Text>{joinNames(activePoints.map((point) => point.name))}.</Text>
          ) : (
            <Text c="dimmed">Loket adalah tempat nomor dipanggil: loket, meja, bay bengkel, kursi, atau ruang praktik.</Text>
          )}
          {idlePoints.length > 0 && (
            <Text className={classes.attention}>
              {joinNames(idlePoints.map((point) => point.name))} belum punya layanan, jadi belum bisa memanggil.
            </Text>
          )}
          {activePoints.length > 0 && unservedServices.length > 0 && (
            <Text className={classes.attention}>
              Layanan {joinNames(unservedServices.map((service) => service.name))} belum dilayani loket mana pun.
            </Text>
          )}
        </Stack>
      ),
    },
    {
      title: 'Petugas',
      done: operators.length > 0,
      to: '/admin/petugas',
      actionOpen: 'Tambah petugas',
      summary:
        operators.length > 0 ? (
          <Text>{joinNames(operators.map((user) => user.name))}.</Text>
        ) : (
          <Text c="dimmed">Tiap petugas sebaiknya punya akun sendiri supaya riwayat panggilan tercatat per orang.</Text>
        ),
    },
  ]
}

export default function SetupPage({ settings }) {
  const services = useResource('/services?includeInactive=true')
  const servicePoints = useResource('/service-points')
  const users = useResource('/users')
  const tickets = useResource('/tickets?limit=500')

  return (
    <ResourceState resources={[settings, services, servicePoints, users, tickets]}>
      {() => {
        const stops = buildStops({
          settings: settings.data,
          services: services.data,
          servicePoints: servicePoints.data,
          users: users.data,
        })
        const firstOpen = stops.findIndex((stop) => !stop.done)
        const ready = firstOpen === -1
        const origin = window.location.origin

        return (
          <>
            <PageHeader title="Persiapan" description={todaySummary(tickets.data)} />
            <ol className={classes.route}>
              {stops.map((stop, index) => (
                <Stop
                  key={stop.title}
                  title={stop.title}
                  done={stop.done}
                  attention={stop.attention}
                  current={index === firstOpen}
                >
                  {stop.summary}
                  <Button
                    component={Link}
                    to={stop.to}
                    variant={index === firstOpen ? 'filled' : 'default'}
                    className={classes.stopAction}
                  >
                    {stop.done ? 'Ubah' : stop.actionOpen}
                  </Button>
                </Stop>
              ))}
              <Stop title="Layar TV dan QR" done={ready} current={ready} last>
                <Text c={ready ? undefined : 'dimmed'}>
                  {ready
                    ? 'Semua siap. Buka layar TV di browser TV, lalu cetak QR untuk ditempel di pintu masuk.'
                    : 'Layar sudah bisa dibuka, tapi baru berisi setelah halte di atas selesai.'}
                </Text>
                <div className={classes.screens}>
                  <div className={classes.screen}>
                    <Text fw={600}>Layar TV</Text>
                    <Anchor href="/tv" target="_blank" className={classes.address}>
                      {origin}/tv
                    </Anchor>
                    <Button component="a" href="/tv" target="_blank" variant={ready ? 'filled' : 'default'} mt="xs">
                      Buka layar TV
                    </Button>
                  </div>
                  <div className={classes.screen}>
                    <Text fw={600}>Ambil antrian lewat HP</Text>
                    <Anchor href="/ambil" target="_blank" className={classes.address}>
                      {origin}/ambil
                    </Anchor>
                    <QRCode value={`${origin}/ambil`} size={104} margin={0} mt="xs" aria-label="QR untuk mengambil antrian" />
                  </div>
                </div>
              </Stop>
            </ol>
          </>
        )
      }}
    </ResourceState>
  )
}

function Stop({ title, done, attention = false, current, last = false, children }) {
  const stateClass = [done && classes.stopDone, attention && classes.stopAttention, current && classes.stopCurrent]
    .filter(Boolean)
    .join(' ')
  const statusText = done ? ' (selesai)' : attention ? ' (perlu dibereskan)' : ' (belum)'
  return (
    <li className={`${classes.stop} ${stateClass} ${last ? classes.stopLast : ''}`} aria-current={current ? 'step' : undefined}>
      <span className={classes.stopMarker}>
        {done && <CheckIcon />}
        {attention && <WarnIcon />}
      </span>
      <div className={classes.stopBody}>
        <h2 className={classes.stopTitle}>
          {title}
          <span className={classes.srOnly}>{statusText}</span>
        </h2>
        {children}
      </div>
    </li>
  )
}
