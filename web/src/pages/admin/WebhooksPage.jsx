import { useState } from 'react'
import {
  Alert,
  Button,
  Checkbox,
  CopyButton,
  Group,
  Modal,
  Paper,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
} from '@mantine/core'
import { request, useResource } from '../../app/api.js'
import { ActiveBadge, FormDrawer, PageHeader, ResourceState } from './parts.jsx'
import classes from './admin.module.css'

const EVENTS = [
  { value: 'ticket.created', label: 'Tiket diambil' },
  { value: 'ticket.called', label: 'Dipanggil' },
  { value: 'ticket.recalled', label: 'Dipanggil ulang' },
  { value: 'ticket.serving', label: 'Mulai dilayani' },
  { value: 'ticket.done', label: 'Selesai' },
  { value: 'ticket.skipped', label: 'Dilewati' },
  { value: 'ticket.transferred', label: 'Dipindah layanan' },
  { value: 'queue.reset', label: 'Antrean direset' },
]

const ALL_EVENTS = '*'
const EMPTY_WEBHOOK = { url: '', events: [ALL_EVENTS], isActive: true }

const dateTime = new Intl.DateTimeFormat('id', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

function eventsLabel(events) {
  if (events.includes(ALL_EVENTS)) return 'Semua event'
  return events.map((event) => EVENTS.find((item) => item.value === event)?.label ?? event).join(', ')
}

function isSuccess(statusCode) {
  return statusCode >= 200 && statusCode < 300
}

function LastDelivery({ webhook }) {
  if (!webhook.lastDeliveredAt) return <Text size="sm" c="dimmed">Belum pernah</Text>
  const when = dateTime.format(new Date(webhook.lastDeliveredAt))
  if (isSuccess(webhook.lastStatusCode)) {
    return (
      <Text size="sm">
        Berhasil ({webhook.lastStatusCode}), {when}
      </Text>
    )
  }
  return (
    <Text size="sm" className={classes.attention}>
      Gagal ({webhook.lastStatusCode ?? webhook.lastError ?? 'tanpa jawaban'}), {when}
    </Text>
  )
}

export default function WebhooksPage() {
  const webhooks = useResource('/webhooks')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_WEBHOOK)
  const [deleting, setDeleting] = useState(null)
  const [testing, setTesting] = useState(null)
  const [notice, setNotice] = useState(null)

  function open(webhook) {
    setEditing(webhook ?? 'new')
    setForm(webhook ? { url: webhook.url, events: webhook.events, isActive: webhook.isActive } : EMPTY_WEBHOOK)
  }

  async function save() {
    if (editing === 'new') await request('/webhooks', { method: 'POST', body: form })
    else await request(`/webhooks/${editing.id}`, { method: 'PATCH', body: form })
    webhooks.reload()
  }

  async function runTest(webhook) {
    setTesting(webhook.id)
    setNotice(null)
    try {
      const { data } = await request(`/webhooks/${webhook.id}/test`, { method: 'POST' })
      setNotice(
        isSuccess(data.statusCode)
          ? { color: 'kyu', text: `Event percobaan diterima ${webhook.url} dengan status ${data.statusCode}.` }
          : { color: 'red', text: `Event percobaan ke ${webhook.url} gagal: ${data.error ?? `status ${data.statusCode}`}.` },
      )
      webhooks.reload()
    } catch (error) {
      setNotice({ color: 'red', text: error.message })
    } finally {
      setTesting(null)
    }
  }

  async function confirmDelete() {
    await request(`/webhooks/${deleting.id}`, { method: 'DELETE' })
    setDeleting(null)
    webhooks.reload()
  }

  const allEvents = form.events.includes(ALL_EVENTS)

  return (
    <>
      <PageHeader
        title="Webhook"
        description="Kirim kabar perubahan antrian ke sistem lain, misalnya bot WhatsApp atau aplikasi kasir. Bagian ini untuk developer."
        action={<Button onClick={() => open(null)}>Tambah webhook</Button>}
      />
      {notice && (
        <Alert color={notice.color} variant="light" mb="md" withCloseButton onClose={() => setNotice(null)} role="status">
          {notice.text}
        </Alert>
      )}
      <ResourceState resources={[webhooks]}>
        {() =>
          webhooks.data.length === 0 ? (
            <Paper withBorder radius="md" p="xl" className={classes.empty}>
              <Text fw={600}>Belum ada webhook</Text>
              <Text c="dimmed" size="sm" mt={4} maw={520}>
                Kyu tetap berjalan normal tanpa webhook. Tambahkan hanya kalau ada sistem lain yang perlu tahu saat tiket diambil,
                dipanggil, atau selesai. Format payload ada di <a href="/docs">dokumentasi API</a>.
              </Text>
            </Paper>
          ) : (
            <Paper withBorder radius="md" className={classes.tableCard}>
                <Table verticalSpacing="sm" horizontalSpacing="md">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>URL</Table.Th>
                      <Table.Th>Event</Table.Th>
                      <Table.Th>Pengiriman terakhir</Table.Th>
                      <Table.Th>Status</Table.Th>
                      <Table.Th aria-label="Aksi" />
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {webhooks.data.map((webhook) => (
                      <Table.Tr key={webhook.id}>
                        <Table.Td className={`${classes.mono} ${classes.url}`}>{webhook.url}</Table.Td>
                        <Table.Td data-label="Event">{eventsLabel(webhook.events)}</Table.Td>
                        <Table.Td data-label="Terakhir">
                          <LastDelivery webhook={webhook} />
                        </Table.Td>
                        <Table.Td data-label="Status">
                          <ActiveBadge active={webhook.isActive} />
                        </Table.Td>
                        <Table.Td className={classes.actionCell}>
                          <Group gap="xs" justify="flex-end" wrap="nowrap">
                            <Button variant="default" size="sm" loading={testing === webhook.id} onClick={() => runTest(webhook)}>
                              Uji
                            </Button>
                            <Button variant="default" size="sm" onClick={() => open(webhook)}>
                              Ubah
                            </Button>
                            <Button variant="subtle" color="red.9" size="sm" onClick={() => setDeleting(webhook)}>
                              Hapus
                            </Button>
                          </Group>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
            </Paper>
          )
        }
      </ResourceState>

      <FormDrawer
        opened={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Tambah webhook' : 'Ubah webhook'}
        onSubmit={save}
      >
        <TextInput
          label="URL tujuan"
          placeholder="https://"
          type="url"
          value={form.url}
          onChange={(event) => setForm((previous) => ({ ...previous, url: event.currentTarget.value }))}
          classNames={{ input: classes.mono }}
          required
        />
        <Stack gap="xs">
          <Text fw={600} size="sm">
            Event yang dikirim
          </Text>
          <Checkbox
            label="Semua event, termasuk yang ditambahkan nanti"
            checked={allEvents}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, events: event.currentTarget.checked ? [ALL_EVENTS] : [] }))
            }
          />
          {!allEvents && (
            <Checkbox.Group value={form.events} onChange={(events) => setForm((previous) => ({ ...previous, events }))}>
              <Stack gap="xs" pl="lg">
                {EVENTS.map((event) => (
                  <Checkbox
                    key={event.value}
                    value={event.value}
                    label={
                      <span>
                        {event.label} <span className={classes.eventKey}>{event.value}</span>
                      </span>
                    }
                  />
                ))}
              </Stack>
            </Checkbox.Group>
          )}
        </Stack>
        {editing !== 'new' && editing && (
          <Stack gap={6}>
            <Text fw={600} size="sm">
              Secret
            </Text>
            <Text size="xs" c="dimmed">
              Dipakai sistem penerima untuk memeriksa tanda tangan HMAC di header setiap kiriman.
            </Text>
            <Group gap="xs" wrap="nowrap">
              <code className={classes.secret}>{editing.secret}</code>
              <CopyButton value={editing.secret}>
                {({ copied, copy }) => (
                  <Button variant="default" size="sm" onClick={copy}>
                    {copied ? 'Tersalin' : 'Salin'}
                  </Button>
                )}
              </CopyButton>
            </Group>
          </Stack>
        )}
        {editing !== 'new' && (
          <Switch
            label="Aktif"
            checked={form.isActive}
            onChange={(event) => setForm((previous) => ({ ...previous, isActive: event.currentTarget.checked }))}
          />
        )}
      </FormDrawer>

      <DeleteModal webhook={deleting} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
    </>
  )
}

function DeleteModal({ webhook, onCancel, onConfirm }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function handleConfirm() {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
    } catch (deleteError) {
      setError(deleteError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal opened={webhook !== null} onClose={onCancel} title="Hapus webhook?" classNames={{ title: classes.drawerTitle }} centered>
      <Text size="sm">
        Kiriman ke <span className={classes.mono}>{webhook?.url}</span> berhenti sekarang. Kalau nanti perlu lagi, webhook harus
        dibuat ulang dengan secret baru.
      </Text>
      {error && (
        <Alert color="red" variant="light" mt="md">
          {error}
        </Alert>
      )}
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={onCancel}>
          Batal
        </Button>
        <Button color="red.9" loading={busy} onClick={handleConfirm}>
          Hapus webhook
        </Button>
      </Group>
    </Modal>
  )
}
