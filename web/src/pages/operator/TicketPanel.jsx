import { useEffect, useRef, useState } from 'react'
import { Alert, Anchor, Button, Drawer, Group, Kbd, Popover, Radio, Stack, Text } from '@mantine/core'
import { request } from '../../app/api.js'
import { PrefixPlate } from '../../app/PrefixPlate.jsx'
import classes from './operator.module.css'

const MAX_RECALL = 3
const timeFormat = new Intl.DateTimeFormat('id', { hour: '2-digit', minute: '2-digit' })

function isTyping(target) {
  const tag = target?.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable
}

function ActionLabel({ children, shortcut }) {
  return (
    <span className={classes.actionLabel}>
      {children}
      {shortcut && <Kbd className={classes.kbd}>{shortcut}</Kbd>}
    </span>
  )
}

function CustomerDetails({ ticket }) {
  const fields = ticket.service?.formFields ?? []
  const attributes = ticket.attributes ?? {}
  const rows = [
    ticket.customerName && { label: 'Nama', value: ticket.customerName },
    ticket.customerPhone && {
      label: 'WhatsApp',
      value: (
        <Anchor href={`https://wa.me/${ticket.customerPhone}`} target="_blank" rel="noreferrer">
          +{ticket.customerPhone}
        </Anchor>
      ),
    },
    ...fields
      .filter((field) => attributes[field.key] !== undefined && attributes[field.key] !== '')
      .map((field) => ({ label: field.label, value: String(attributes[field.key]) })),
  ].filter(Boolean)

  if (!rows.length) return null
  return (
    <dl className={classes.details}>
      {rows.map((row) => (
        <div key={row.label} className={classes.detailRow}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function TransferDrawer({ opened, onClose, ticket, services, onTransfer, busy }) {
  const targets = services.filter((service) => service.id !== ticket?.serviceId)
  const [serviceId, setServiceId] = useState(null)

  return (
    <Drawer opened={opened} onClose={onClose} position="right" size="md" title={`Transfer ${ticket?.code ?? ''}`}>
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          Pelanggan masuk ke antrian layanan tujuan dengan nomor yang sama, di urutan paling belakang.
        </Text>
        {targets.length === 0 ? (
          <Text>Belum ada layanan lain untuk tujuan transfer.</Text>
        ) : (
          <Radio.Group value={serviceId} onChange={setServiceId} label="Layanan tujuan">
            <Stack gap="xs" mt="xs">
              {targets.map((service) => (
                <Radio.Card key={service.id} value={String(service.id)} className={classes.radioCard}>
                  <Group gap="sm" wrap="nowrap">
                    <Radio.Indicator />
                    <PrefixPlate prefix={service.prefix} />
                    <Text fw={600}>{service.name}</Text>
                  </Group>
                </Radio.Card>
              ))}
            </Stack>
          </Radio.Group>
        )}
        <Button disabled={!serviceId} loading={busy} onClick={() => onTransfer(Number(serviceId))}>
          Transfer
        </Button>
      </Stack>
    </Drawer>
  )
}

// Tiket transfer memakai kode asalnya (lihat Ticket.transfer), jadi nomor SB-004 bisa antri di layanan lain.
// Layanan asal terbaca dari prefix kode supaya petugas tidak mengira nomornya salah masuk.
export function transferOrigin(ticket, services) {
  if (!ticket.transferredFromId) return null
  const prefix = ticket.code.split('-')[0]
  return services.find((service) => service.prefix === prefix)?.name ?? 'layanan lain'
}

export function TicketPanel({ active = true, point, ticket, waitingCount, services, onChanged }) {
  const [busy, setBusy] = useState(null)
  const [message, setMessage] = useState(null)
  const [transferOpened, setTransferOpened] = useState(false)
  const [skipOpened, setSkipOpened] = useState(false)

  async function run(action, steps) {
    setBusy(action)
    setMessage(null)
    try {
      await steps()
    } catch (error) {
      setMessage({ error: true, text: error.message })
    } finally {
      setBusy(null)
      onChanged()
    }
  }

  async function callNext() {
    const result = await request(`/service-points/${point.id}/call-next`, { method: 'POST' })
    if (!result.data) setMessage({ error: false, text: 'Tidak ada antrian yang menunggu.' })
  }

  const status = (name) => request(`/tickets/${ticket.id}/${name}`, { method: 'POST' })

  const actions = {
    next: () => run('next', callNext),
    serve: () => run('serve', () => status('serve')),
    recall: () => run('recall', () => status('recall')),
    finishNext: () =>
      run('finishNext', async () => {
        await status('finish')
        if (waitingCount > 0) await callNext()
      }),
    finish: () => run('finish', () => status('finish')),
    skip: () =>
      run('skip', async () => {
        setSkipOpened(false)
        await status('skip')
      }),
    transfer: (serviceId) =>
      run('transfer', async () => {
        await request(`/tickets/${ticket.id}/transfer`, { method: 'POST', body: { serviceId } })
        setTransferOpened(false)
      }),
  }

  const state = ticket?.status ?? 'idle'
  const canRecall = state === 'called' && ticket.recallCount < MAX_RECALL

  // Shortcut satu huruf: petugas sering bekerja sambil melayani, jadi tidak perlu mengarahkan mouse.
  const shortcuts = useRef({})
  shortcuts.current = {
    p: state === 'idle' && waitingCount > 0 ? actions.next : null,
    m: state === 'called' ? actions.serve : null,
    u: canRecall ? actions.recall : null,
    l: state === 'called' ? () => setSkipOpened(true) : null,
    t: state !== 'idle' ? () => setTransferOpened(true) : null,
    s: state === 'serving' ? actions.finishNext : null,
  }
  const locked = busy !== null || transferOpened
  useEffect(() => {
    function onKey(event) {
      // Loket di tab lain tetap hidup di belakang; pintasan hanya untuk tab yang sedang dilihat.
      if (!active || locked || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return
      const handler = shortcuts.current[event.key.toLowerCase()]
      if (!handler) return
      event.preventDefault()
      handler()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [locked, active])

  return (
    <section className={classes.panel} aria-live="polite">
      {state === 'idle' ? (
        <div className={classes.idle}>
          <Text className={classes.panelLabel}>Belum ada nomor di {point.name}</Text>
          <p className={classes.idleCount}>
            {waitingCount > 0 ? (
              <>
                <span className={classes.idleNumber}>{waitingCount}</span> orang menunggu
              </>
            ) : (
              'Belum ada yang menunggu'
            )}
          </p>
        </div>
      ) : (
        <div className={classes.current}>
          <Group gap="xs">
            {state === 'called' ? (
              <span className={classes.tagCalling}>Dipanggil</span>
            ) : (
              <span className={classes.tagServing}>Sedang dilayani</span>
            )}
            <Text size="sm" c="dimmed">
              {state === 'called'
                ? `pukul ${timeFormat.format(new Date(ticket.calledAt))}${ticket.recallCount ? `, dipanggil ulang ${ticket.recallCount}x` : ''}`
                : `sejak ${timeFormat.format(new Date(ticket.servingAt))}`}
            </Text>
          </Group>
          <div className={classes.codeRow}>
            <PrefixPlate prefix={ticket.service?.prefix} large />
            <span className={classes.code}>{ticket.code}</span>
          </div>
          <Text fw={600} c="dimmed">
            {ticket.service?.name}
            {transferOrigin(ticket, services) && `, pindahan dari ${transferOrigin(ticket, services)}`}
          </Text>
          <CustomerDetails ticket={ticket} />
        </div>
      )}

      <div className={classes.primaryArea}>
        {state === 'idle' && (
          <Button size="xl" fullWidth onClick={actions.next} loading={busy === 'next'} disabled={waitingCount === 0}>
            <ActionLabel shortcut="P">Panggil berikutnya</ActionLabel>
          </Button>
        )}
        {state === 'called' && (
          <Button size="xl" fullWidth onClick={actions.serve} loading={busy === 'serve'}>
            <ActionLabel shortcut="M">Mulai layani</ActionLabel>
          </Button>
        )}
        {state === 'serving' && (
          <Button size="xl" fullWidth onClick={actions.finishNext} loading={busy === 'finishNext'}>
            <ActionLabel shortcut="S">{waitingCount > 0 ? 'Selesai, panggil berikutnya' : 'Selesai'}</ActionLabel>
          </Button>
        )}
      </div>

      {state !== 'idle' && (
        <Group gap="xs" className={classes.secondary}>
          {state === 'called' && (
            <>
              <Button variant="default" onClick={actions.recall} loading={busy === 'recall'} disabled={!canRecall}>
                <ActionLabel shortcut="U">Panggil ulang</ActionLabel>
              </Button>
              <Popover opened={skipOpened} onChange={setSkipOpened} position="bottom-start" withArrow trapFocus>
                <Popover.Target>
                  <Button variant="default" onClick={() => setSkipOpened((value) => !value)}>
                    <ActionLabel shortcut="L">Lewati</ActionLabel>
                  </Button>
                </Popover.Target>
                <Popover.Dropdown>
                  <Text size="sm" maw={240}>
                    Lewati {ticket.code}? Nomornya pindah ke daftar Dilewati dan bisa dipanggil lagi kalau pelanggan kembali.
                  </Text>
                  <Group gap="xs" mt="sm">
                    <Button size="xs" onClick={actions.skip} loading={busy === 'skip'}>
                      Ya, lewati
                    </Button>
                    <Button size="xs" variant="subtle" onClick={() => setSkipOpened(false)}>
                      Batal
                    </Button>
                  </Group>
                </Popover.Dropdown>
              </Popover>
            </>
          )}
          {state === 'serving' && waitingCount > 0 && (
            <Button variant="default" onClick={actions.finish} loading={busy === 'finish'}>
              Selesai saja
            </Button>
          )}
          <Button variant="default" onClick={() => setTransferOpened(true)}>
            <ActionLabel shortcut="T">Transfer</ActionLabel>
          </Button>
        </Group>
      )}

      {state === 'called' && !canRecall && (
        <Text size="sm" c="dimmed" mt="xs">
          Sudah dipanggil ulang {MAX_RECALL}x. Lewati kalau pelanggan tidak datang.
        </Text>
      )}
      {message && (
        <Alert mt="sm" variant="light" color={message.error ? 'red' : 'gray'} role={message.error ? 'alert' : 'status'}>
          {message.text}
        </Alert>
      )}

      <TransferDrawer
        opened={transferOpened}
        onClose={() => setTransferOpened(false)}
        ticket={ticket}
        services={services}
        onTransfer={actions.transfer}
        busy={busy === 'transfer'}
      />
    </section>
  )
}
