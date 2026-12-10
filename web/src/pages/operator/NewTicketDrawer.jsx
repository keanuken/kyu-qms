import { useState } from 'react'
import { Alert, Button, Drawer, Group, NumberInput, Radio, Select, Stack, Text, TextInput } from '@mantine/core'
import { request } from '../../app/api.js'
import { PrefixPlate } from '../../app/PrefixPlate.jsx'
import classes from './operator.module.css'

const EMPTY = { serviceId: null, customerName: '', customerPhone: '', attributes: {} }

function FieldInput({ field, value, onChange }) {
  const common = { label: field.label, required: field.required, value: value ?? '' }
  if (field.type === 'select') {
    return <Select {...common} data={field.options ?? []} value={value ?? null} onChange={onChange} allowDeselect={!field.required} />
  }
  if (field.type === 'number') {
    return <NumberInput {...common} onChange={onChange} min={0} allowDecimal={false} />
  }
  return <TextInput {...common} onChange={(event) => onChange(event.currentTarget.value)} />
}

// Untuk pelanggan yang datang tanpa HP: petugas mengambilkan nomor dan menyebutkannya.
export function NewTicketDrawer({ opened, onClose, services }) {
  const [form, setForm] = useState(EMPTY)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const service = services.find((item) => String(item.id) === form.serviceId)
  const set = (field) => (value) => setForm((previous) => ({ ...previous, [field]: value }))
  const setAttribute = (key) => (value) =>
    setForm((previous) => ({ ...previous, attributes: { ...previous.attributes, [key]: value } }))

  function reset() {
    setForm(EMPTY)
    setResult(null)
    setError(null)
  }

  function close() {
    reset()
    onClose()
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const attributes = Object.fromEntries(
      Object.entries(form.attributes).filter(([, value]) => value !== '' && value !== null && value !== undefined),
    )
    try {
      const payload = await request('/tickets', {
        method: 'POST',
        body: {
          serviceId: Number(form.serviceId),
          source: 'staff',
          customerName: form.customerName.trim() || undefined,
          customerPhone: form.customerPhone.trim() || undefined,
          attributes,
        },
      })
      setResult(payload.data)
    } catch (submitError) {
      setError(submitError.message)
    }
    setBusy(false)
  }

  return (
    <Drawer opened={opened} onClose={close} position="right" size="md" title="Ambil nomor untuk pelanggan">
      {result ? (
        <Stack gap="md">
          <Text c="dimmed">Sebutkan nomor ini ke pelanggan.</Text>
          <div className={classes.codeRow}>
            <PrefixPlate prefix={result.service?.prefix} large />
            <span className={classes.code}>{result.code}</span>
          </div>
          <Text fw={600}>
            {result.service?.name}, {result.position <= 1 ? 'berikutnya dipanggil' : `${result.position - 1} orang di depannya`}
          </Text>
          <Group>
            <Button onClick={reset}>Ambil nomor lagi</Button>
            <Button variant="default" onClick={close}>
              Tutup
            </Button>
          </Group>
        </Stack>
      ) : (
        <form onSubmit={submit}>
          <Stack gap="md">
            <Radio.Group value={form.serviceId} onChange={set('serviceId')} label="Layanan" required>
              <Stack gap="xs" mt="xs">
                {services.map((item) => (
                  <Radio.Card key={item.id} value={String(item.id)} className={classes.radioCard} disabled={!item.isOpenNow}>
                    <Group gap="sm" wrap="nowrap">
                      <Radio.Indicator disabled={!item.isOpenNow} />
                      <PrefixPlate prefix={item.prefix} muted={!item.isOpenNow} />
                      <div>
                        <Text fw={600}>{item.name}</Text>
                        {!item.isOpenNow && (
                          <Text size="sm" c="dimmed">
                            Tutup sekarang
                          </Text>
                        )}
                      </div>
                    </Group>
                  </Radio.Card>
                ))}
              </Stack>
            </Radio.Group>
            <TextInput label="Nama pelanggan" description="Opsional" value={form.customerName} onChange={(event) => set('customerName')(event.currentTarget.value)} />
            <TextInput
              label="Nomor WhatsApp"
              description="Opsional, misalnya 0812 3456 7890"
              inputMode="tel"
              value={form.customerPhone}
              onChange={(event) => set('customerPhone')(event.currentTarget.value)}
            />
            {service?.formFields?.map((field) => (
              <FieldInput key={field.key} field={field} value={form.attributes[field.key]} onChange={setAttribute(field.key)} />
            ))}
            {error && (
              <Alert color="red" variant="light" role="alert">
                {error}
              </Alert>
            )}
            <Button type="submit" loading={busy} disabled={!form.serviceId}>
              Ambil nomor
            </Button>
          </Stack>
        </form>
      )}
    </Drawer>
  )
}
