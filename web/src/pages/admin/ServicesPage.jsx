import { useState } from 'react'
import {
  ActionIcon,
  Button,
  Checkbox,
  Group,
  NumberInput,
  Paper,
  Select,
  Stack,
  Switch,
  Table,
  TagsInput,
  Text,
  TextInput,
} from '@mantine/core'
import { request, useResource } from '../../app/api.js'
import { ResetQueueModal } from '../../app/ResetQueueModal.jsx'
import { ActiveBadge, FormDrawer, PageHeader, PrefixPlate, ResourceState } from './parts.jsx'
import classes from './admin.module.css'

const FIELD_TYPES = [
  { value: 'text', label: 'Teks' },
  { value: 'number', label: 'Angka' },
  { value: 'select', label: 'Pilihan' },
]

const PREFIX_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

function prefixError(prefix) {
  if ([...prefix].some((char) => char === 'O' || char === 'I')) return 'Huruf depan tidak boleh memakai O atau I karena mirip angka 0 dan 1 di layar.'
  if (![...prefix].every((char) => PREFIX_LETTERS.includes(char))) return 'Huruf depan hanya huruf. Nomor urut ditambahkan otomatis, misalnya SR-001.'
  return null
}

const EMPTY_SERVICE = { prefix: '', name: '', openAt: '', closeAt: '', dailyQuota: '', formFields: [], isActive: true }

// Key field baru dibuat dari label supaya pemilik usaha tidak perlu memikirkan format teknisnya.
// Key field lama tidak diubah karena sudah dipakai di data tiket yang tersimpan.
function keyFromLabel(label) {
  const allowed = 'abcdefghijklmnopqrstuvwxyz0123456789'
  const words = label.toLowerCase().split(' ')
  return words
    .map((word) => [...word].filter((char) => allowed.includes(char)).join(''))
    .filter(Boolean)
    .join('_')
}

function hoursLabel(service) {
  if (!service.openAt || !service.closeAt) return 'Sepanjang hari'
  return `${service.openAt}–${service.closeAt}`
}

function toForm(service) {
  return {
    prefix: service.prefix,
    name: service.name,
    openAt: service.openAt ?? '',
    closeAt: service.closeAt ?? '',
    dailyQuota: service.dailyQuota ?? '',
    formFields: service.formFields.map((field) => ({ ...field, options: field.options ?? [] })),
    isActive: service.isActive,
  }
}

function toPayload(form) {
  return {
    prefix: form.prefix,
    name: form.name,
    openAt: form.openAt || null,
    closeAt: form.closeAt || null,
    dailyQuota: form.dailyQuota === '' ? null : Number(form.dailyQuota),
    formFields: form.formFields.map((field) => ({
      key: field.key || keyFromLabel(field.label),
      label: field.label,
      type: field.type,
      required: field.required,
      ...(field.type === 'select' ? { options: field.options } : {}),
    })),
    isActive: form.isActive,
  }
}

export default function ServicesPage() {
  const services = useResource('/services?includeInactive=true')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_SERVICE)
  const [resetting, setResetting] = useState(null)

  function open(service) {
    setEditing(service ?? 'new')
    setForm(service ? toForm(service) : EMPTY_SERVICE)
  }

  async function save() {
    const body = toPayload(form)
    if (editing === 'new') await request('/services', { method: 'POST', body })
    else await request(`/services/${editing.id}`, { method: 'PATCH', body })
    services.reload()
  }

  const update = (field) => (value) => setForm((previous) => ({ ...previous, [field]: value }))
  const updateField = (index, changes) =>
    setForm((previous) => ({
      ...previous,
      formFields: previous.formFields.map((field, position) => (position === index ? { ...field, ...changes } : field)),
    }))

  return (
    <>
      <PageHeader
        title="Layanan"
        description="Layanan adalah jenis antrian, misalnya Servis ringan dengan nomor SR-001, SR-002, dan seterusnya. Ruang, bay, atau loket yang melayaninya diatur di halaman Loket."
        action={<Button onClick={() => open(null)}>Tambah layanan</Button>}
      />
      <ResourceState resources={[services]}>
        {() =>
          services.data.length === 0 ? (
            <EmptyServices onAdd={() => open(null)} />
          ) : (
            <Paper withBorder radius="md" className={classes.tableCard}>
                <Table verticalSpacing="sm" horizontalSpacing="md" highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Layanan</Table.Th>
                      <Table.Th>Jam ambil</Table.Th>
                      <Table.Th>Kuota harian</Table.Th>
                      <Table.Th>Data pelanggan</Table.Th>
                      <Table.Th>Status</Table.Th>
                      <Table.Th aria-label="Aksi" />
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {services.data.map((service) => (
                      <Table.Tr key={service.id}>
                        <Table.Td>
                          <span className={classes.serviceCell}>
                            <PrefixPlate prefix={service.prefix} muted={!service.isActive} />
                            {service.name}
                          </span>
                        </Table.Td>
                        <Table.Td className={classes.numeric} data-label="Jam ambil">
                          {hoursLabel(service)}
                        </Table.Td>
                        <Table.Td className={classes.numeric} data-label="Kuota harian">
                          {service.dailyQuota ?? 'Tanpa batas'}
                        </Table.Td>
                        <Table.Td data-label="Data pelanggan">
                          {service.formFields.length === 0
                            ? 'Tidak ada'
                            : service.formFields.map((field) => field.label).join(', ')}
                        </Table.Td>
                        <Table.Td data-label="Status">
                          <ActiveBadge active={service.isActive} />
                        </Table.Td>
                        <Table.Td ta="right" className={classes.actionCell}>
                          <Group gap="xs" justify="flex-end" wrap="nowrap">
                            <Button variant="subtle" color="gray" size="sm" onClick={() => setResetting(service)}>
                              Reset antrean
                            </Button>
                            <Button variant="default" size="sm" onClick={() => open(service)}>
                              Ubah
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

      <ResetQueueModal
        opened={resetting !== null}
        onClose={() => setResetting(null)}
        services={resetting ? [resetting] : []}
      />

      <FormDrawer
        opened={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Tambah layanan' : 'Ubah layanan'}
        onSubmit={save}
        canSubmit={!prefixError(form.prefix)}
      >
        <Group align="flex-start" wrap="nowrap">
          <TextInput
            label="Huruf depan"
            value={form.prefix}
            onChange={(event) => update('prefix')(event.currentTarget.value.toUpperCase())}
            maxLength={3}
            error={Boolean(prefixError(form.prefix))}
            required
            w={112}
            classNames={{ input: classes.prefixInput }}
          />
          <TextInput label="Nama layanan" value={form.name} onChange={(event) => update('name')(event.currentTarget.value)} required flex={1} />
        </Group>
        <Text size="xs" mt={-8} c={prefixError(form.prefix) ? 'red.9' : 'dimmed'} aria-live="polite">
          {prefixError(form.prefix) ?? '1 sampai 3 huruf, misalnya SR. Nomor urut ditambahkan otomatis: SR-001, SR-002. Hindari O dan I karena mirip 0 dan 1.'}
        </Text>

        <Text size="sm" className={classes.note}>
          Satu layanan bisa dilayani beberapa ruang sekaligus. Misalnya servis ringan dengan 3 bay: buat satu layanan di
          sini, lalu tambahkan Bay 1, Bay 2, dan Bay 3 di halaman Loket dan centang layanan ini. Bay yang kosong memanggil
          nomor berikutnya.
        </Text>

        <Group grow align="flex-start">
          <TextInput type="time" label="Buka ambil antrian" value={form.openAt} onChange={(event) => update('openAt')(event.currentTarget.value)} />
          <TextInput type="time" label="Tutup" value={form.closeAt} onChange={(event) => update('closeAt')(event.currentTarget.value)} />
        </Group>
        <Text size="xs" c="dimmed" mt={-8}>
          Kosongkan keduanya kalau antrian bisa diambil sepanjang hari.
        </Text>

        <NumberInput
          label="Kuota harian"
          description="Kosongkan kalau tidak dibatasi."
          value={form.dailyQuota}
          onChange={update('dailyQuota')}
          min={1}
          allowDecimal={false}
          allowNegative={false}
        />

        <Stack gap="xs">
          <Text fw={600} size="sm">
            Data yang diminta dari pelanggan
          </Text>
          <Text size="xs" c="dimmed" mt={-4}>
            Misalnya jumlah orang untuk restoran atau plat nomor untuk bengkel.
          </Text>
          {form.formFields.map((field, index) => (
            <Paper key={index} withBorder p="sm" radius="md">
              <Stack gap="xs">
                <Group align="flex-end" wrap="nowrap">
                  <TextInput
                    label="Pertanyaan"
                    value={field.label}
                    onChange={(event) => updateField(index, { label: event.currentTarget.value })}
                    required
                    flex={1}
                  />
                  <Select
                    label="Jenis"
                    data={FIELD_TYPES}
                    value={field.type}
                    onChange={(value) => updateField(index, { type: value ?? 'text' })}
                    allowDeselect={false}
                    w={120}
                  />
                </Group>
                {field.type === 'select' && (
                  <TagsInput
                    label="Pilihan jawaban"
                    description="Tekan Enter setelah tiap pilihan."
                    value={field.options}
                    onChange={(options) => updateField(index, { options })}
                  />
                )}
                <Group justify="space-between">
                  <Checkbox
                    label="Wajib diisi"
                    checked={field.required}
                    onChange={(event) => updateField(index, { required: event.currentTarget.checked })}
                  />
                  <ActionIcon
                    variant="subtle"
                    color="red.9"
                    aria-label={`Hapus pertanyaan ${field.label || index + 1}`}
                    onClick={() =>
                      setForm((previous) => ({
                        ...previous,
                        formFields: previous.formFields.filter((_item, position) => position !== index),
                      }))
                    }
                  >
                    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </ActionIcon>
                </Group>
              </Stack>
            </Paper>
          ))}
          <Button
            variant="default"
            size="sm"
            onClick={() =>
              setForm((previous) => ({
                ...previous,
                formFields: [...previous.formFields, { key: '', label: '', type: 'text', required: false, options: [] }],
              }))
            }
            className={classes.alignStart}
          >
            Tambah pertanyaan
          </Button>
        </Stack>

        {editing !== 'new' && (
          <Switch
            label="Aktif"
            description="Layanan nonaktif tidak muncul di layar ambil antrian."
            checked={form.isActive}
            onChange={(event) => update('isActive')(event.currentTarget.checked)}
          />
        )}
      </FormDrawer>
    </>
  )
}

function EmptyServices({ onAdd }) {
  return (
    <Paper withBorder radius="md" p="xl" className={classes.empty}>
      <Text fw={600}>Belum ada layanan</Text>
      <Text c="dimmed" size="sm" mt={4} maw={480}>
        Mulai dengan satu layanan, misalnya “Umum” dengan huruf A. Layanan lain bisa ditambah kapan saja.
      </Text>
      <Button mt="md" onClick={onAdd}>
        Tambah layanan
      </Button>
    </Paper>
  )
}
