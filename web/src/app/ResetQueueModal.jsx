import { useEffect, useState } from 'react'
import { Alert, Button, Checkbox, Group, Modal, Stack, Text } from '@mantine/core'
import { request } from './api.js'
import { PrefixPlate } from './PrefixPlate.jsx'

// waiting: null = masih dihitung, false = gagal dihitung (cukup tidak disebut).
function waitingNote(waiting, serviceId) {
  if (waiting === null) return 'Menghitung yang menunggu…'
  if (waiting === false) return ''
  const count = waiting.get(serviceId) ?? 0
  if (count === 0) return 'Tidak ada yang menunggu.'
  return `${count} nomor yang masih menunggu akan ditutup.`
}

// Dipakai petugas (layanan di loketnya) dan admin (satu layanan). Mulai antrian baru, misalnya ganti shift:
// nomor berikutnya kembali dari 001 dan nomor yang masih menunggu ditutup.
export function ResetQueueModal({ opened, onClose, services, onReset }) {
  const [selected, setSelected] = useState([])
  const [waiting, setWaiting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const serviceKey = services.map((service) => service.id).join(',')

  useEffect(() => {
    if (!opened) return undefined
    let active = true
    setSelected(serviceKey.split(','))
    setError(null)
    setWaiting(null)
    request('/display').then(
      (payload) => active && setWaiting(new Map(payload.data.services.map((service) => [service.id, service.waiting]))),
      () => active && setWaiting(false),
    )
    return () => {
      active = false
    }
  }, [opened, serviceKey])

  async function reset() {
    setBusy(true)
    setError(null)
    try {
      for (const service of services.filter((item) => selected.includes(String(item.id)))) {
        await request(`/services/${service.id}/reset-queue`, { method: 'POST' })
      }
      onReset?.()
      onClose()
    } catch (resetError) {
      setError(resetError.message)
      onReset?.()
    } finally {
      setBusy(false)
    }
  }

  const rows = services.map((service) => {
    const label = (
      <div>
        <Group gap="xs" wrap="nowrap">
          <PrefixPlate prefix={service.prefix} />
          <Text fw={700}>{service.name}</Text>
        </Group>
        <Text size="sm" c="dimmed" mt={4}>
          Nomor berikutnya {service.prefix}-001. {waitingNote(waiting, service.id)}
        </Text>
      </div>
    )
    if (services.length === 1) return <div key={service.id}>{label}</div>
    return <Checkbox key={service.id} value={String(service.id)} label={label} />
  })

  return (
    <Modal opened={opened} onClose={onClose} title="Reset antrean" centered>
      <Stack gap="md">
        <Text size="sm">
          Nomor dimulai lagi dari 001, misalnya saat ganti shift. Nomor yang masih menunggu ditutup dan tidak bisa
          dipanggil lagi, jadi pelanggannya perlu mengambil nomor baru.
        </Text>
        {services.length === 1 ? (
          rows
        ) : (
          <Checkbox.Group value={selected} onChange={setSelected}>
            <Stack gap="sm">{rows}</Stack>
          </Checkbox.Group>
        )}
        {error && (
          <Alert color="red" variant="light">
            {error}
          </Alert>
        )}
        <Group justify="flex-end" gap="sm">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button color="red" onClick={reset} loading={busy} disabled={selected.length === 0}>
            Reset antrean
          </Button>
        </Group>
      </Stack>
    </Modal>
  )
}
