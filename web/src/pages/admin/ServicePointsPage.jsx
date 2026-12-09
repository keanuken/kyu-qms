import { useState } from 'react'
import { Button, Checkbox, NumberInput, Paper, Select, Stack, Switch, Table, Text, TextInput } from '@mantine/core'
import { request, useResource } from '../../app/api.js'
import { ActiveBadge, FormDrawer, PageHeader, PrefixPlate, ResourceState } from './parts.jsx'
import classes from './admin.module.css'

const POINT_TYPES = [
  { value: 'counter', label: 'Loket' },
  { value: 'table', label: 'Meja' },
  { value: 'bay', label: 'Bay bengkel' },
  { value: 'chair', label: 'Kursi' },
  { value: 'room', label: 'Ruang' },
]

const EMPTY_POINT = { name: '', type: 'counter', capacity: '', serviceIds: [], isActive: true }

function typeLabel(type) {
  return POINT_TYPES.find((item) => item.value === type)?.label ?? type
}

export default function ServicePointsPage() {
  const servicePoints = useResource('/service-points')
  const services = useResource('/services?includeInactive=true')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_POINT)

  function open(point) {
    setEditing(point ?? 'new')
    setForm(
      point
        ? {
            name: point.name,
            type: point.type,
            capacity: point.capacity ?? '',
            serviceIds: point.services.map((service) => String(service.id)),
            isActive: point.isActive,
          }
        : EMPTY_POINT,
    )
  }

  async function save() {
    const body = {
      name: form.name,
      type: form.type,
      capacity: form.capacity === '' ? null : Number(form.capacity),
      serviceIds: form.serviceIds.map(Number),
      isActive: form.isActive,
    }
    if (editing === 'new') await request('/service-points', { method: 'POST', body })
    else await request(`/service-points/${editing.id}`, { method: 'PATCH', body })
    servicePoints.reload()
  }

  const update = (field) => (value) => setForm((previous) => ({ ...previous, [field]: value }))

  return (
    <>
      <PageHeader
        title="Loket"
        description="Tempat nomor antrian dipanggil. Satu loket bisa melayani beberapa layanan."
        action={<Button onClick={() => open(null)}>Tambah loket</Button>}
      />
      <ResourceState resources={[servicePoints, services]}>
        {() =>
          servicePoints.data.length === 0 ? (
            <Paper withBorder radius="md" p="xl" className={classes.empty}>
              <Text fw={600}>Belum ada loket</Text>
              <Text c="dimmed" size="sm" mt={4} maw={480}>
                Tambahkan loket, meja, atau ruang tempat petugas memanggil pelanggan, lalu pilih layanan yang dilayaninya.
              </Text>
              <Button mt="md" onClick={() => open(null)}>
                Tambah loket
              </Button>
            </Paper>
          ) : (
            <Paper withBorder radius="md" className={classes.tableCard}>
                <Table verticalSpacing="sm" horizontalSpacing="md" highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Nama</Table.Th>
                      <Table.Th>Jenis</Table.Th>
                      <Table.Th>Layanan</Table.Th>
                      <Table.Th>Status</Table.Th>
                      <Table.Th aria-label="Aksi" />
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {servicePoints.data.map((point) => (
                      <Table.Tr key={point.id}>
                        <Table.Td fw={600}>{point.name}</Table.Td>
                        <Table.Td data-label="Jenis">
                          {typeLabel(point.type)}
                          {point.capacity ? `, ${point.capacity} orang` : ''}
                        </Table.Td>
                        <Table.Td data-label="Layanan">
                          {point.services.length === 0 ? (
                            // Merah hanya untuk loket aktif, karena loket nonaktif memang tidak memanggil.
                            <Text size="sm" className={point.isActive ? classes.attention : undefined} c={point.isActive ? undefined : 'dimmed'}>
                              {point.isActive ? 'Belum ada, belum bisa memanggil' : 'Belum ada'}
                            </Text>
                          ) : (
                            <span className={classes.plateRow}>
                              {point.services.map((service) => (
                                <span key={service.id} title={service.name}>
                                  <PrefixPlate prefix={service.prefix} muted={!service.isActive} />
                                </span>
                              ))}
                            </span>
                          )}
                        </Table.Td>
                        <Table.Td data-label="Status">
                          <ActiveBadge active={point.isActive} />
                        </Table.Td>
                        <Table.Td ta="right" className={classes.actionCell}>
                          <Button variant="default" size="sm" onClick={() => open(point)}>
                            Ubah
                          </Button>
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
        title={editing === 'new' ? 'Tambah loket' : 'Ubah loket'}
        onSubmit={save}
      >
        <TextInput
          label="Nama"
          description="Ditampilkan di layar TV, misalnya “Loket 1” atau “Meja 4”."
          value={form.name}
          onChange={(event) => update('name')(event.currentTarget.value)}
          required
        />
        <Select label="Jenis" data={POINT_TYPES} value={form.type} onChange={(value) => update('type')(value ?? 'counter')} allowDeselect={false} />
        {form.type === 'table' && (
          <NumberInput
            label="Kapasitas"
            description="Jumlah kursi di meja ini."
            value={form.capacity}
            onChange={update('capacity')}
            min={1}
            allowDecimal={false}
            allowNegative={false}
          />
        )}
        <Checkbox.Group
          label="Layanan yang dilayani"
          description="Petugas di loket ini memanggil nomor dari layanan yang dicentang."
          value={form.serviceIds}
          onChange={update('serviceIds')}
        >
          <Stack gap="xs" mt="xs">
            {(services.data ?? []).map((service) => (
              <Checkbox
                key={service.id}
                value={String(service.id)}
                label={
                  <span className={classes.serviceCell}>
                    <PrefixPlate prefix={service.prefix} muted={!service.isActive} />
                    {service.name}
                    {!service.isActive && <Text span size="xs" c="dimmed">(nonaktif)</Text>}
                  </span>
                }
              />
            ))}
            {services.data?.length === 0 && (
              <Text size="sm" c="dimmed">
                Belum ada layanan. Tambahkan dulu di halaman Layanan.
              </Text>
            )}
          </Stack>
        </Checkbox.Group>
        {editing !== 'new' && (
          <Switch
            label="Aktif"
            description="Loket nonaktif tidak tampil di layar TV dan tidak bisa memanggil."
            checked={form.isActive}
            onChange={(event) => update('isActive')(event.currentTarget.checked)}
          />
        )}
      </FormDrawer>
    </>
  )
}
