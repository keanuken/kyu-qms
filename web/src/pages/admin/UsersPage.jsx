import { useState } from 'react'
import { Badge, Button, Paper, PasswordInput, SegmentedControl, Stack, Switch, Table, Text, TextInput } from '@mantine/core'
import { request, useResource } from '../../app/api.js'
import { ActiveBadge, FormDrawer, PageHeader, ResourceState } from './parts.jsx'
import classes from './admin.module.css'

const ROLES = [
  { value: 'operator', label: 'Petugas' },
  { value: 'admin', label: 'Admin' },
]

const EMPTY_USER = { name: '', username: '', password: '', role: 'operator', isActive: true }

export default function UsersPage({ currentUser }) {
  const users = useResource('/users')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_USER)

  function open(user) {
    setEditing(user ?? 'new')
    setForm(user ? { name: user.name, username: user.username, password: '', role: user.role, isActive: user.isActive } : EMPTY_USER)
  }

  async function save() {
    const { password, isActive, ...fields } = form
    if (editing === 'new') {
      // Akun baru selalu aktif; skema createUser tidak menerima isActive.
      await request('/users', { method: 'POST', body: { ...fields, password } })
    } else {
      fields.isActive = isActive
      await request(`/users/${editing.id}`, { method: 'PATCH', body: password ? { ...fields, password } : fields })
    }
    users.reload()
  }

  const update = (field) => (value) => setForm((previous) => ({ ...previous, [field]: value }))
  const isSelf = editing !== 'new' && editing?.id === currentUser.id

  return (
    <>
      <PageHeader
        title="Petugas"
        description="Akun untuk masuk ke halaman petugas dan admin. Tiap orang sebaiknya punya akun sendiri."
        action={<Button onClick={() => open(null)}>Tambah akun</Button>}
      />
      <ResourceState resources={[users]}>
        {() => (
          <Paper withBorder radius="md" className={classes.tableCard}>
              <Table verticalSpacing="sm" horizontalSpacing="md" highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Nama</Table.Th>
                    <Table.Th>Username</Table.Th>
                    <Table.Th>Peran</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th aria-label="Aksi" />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {users.data.map((user) => (
                    <Table.Tr key={user.id}>
                      <Table.Td fw={600}>
                        {user.name}
                        {user.id === currentUser.id && (
                          <Text span size="sm" c="dimmed" fw={400}>
                            {' '}
                            (Anda)
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td className={classes.mono} data-label="Username">
                      {user.username}
                    </Table.Td>
                      <Table.Td data-label="Peran">
                        {user.role === 'admin' ? (
                          <Badge variant="outline">Admin</Badge>
                        ) : (
                          <Badge variant="outline" color="gray">
                            Petugas
                          </Badge>
                        )}
                      </Table.Td>
                      <Table.Td data-label="Status">
                        <ActiveBadge active={user.isActive} />
                      </Table.Td>
                      <Table.Td ta="right" className={classes.actionCell}>
                        <Button variant="default" size="sm" onClick={() => open(user)}>
                          Ubah
                        </Button>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
          </Paper>
        )}
      </ResourceState>

      <FormDrawer
        opened={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Tambah akun' : 'Ubah akun'}
        onSubmit={save}
      >
        <TextInput label="Nama" value={form.name} onChange={(event) => update('name')(event.currentTarget.value)} required />
        <TextInput
          label="Username"
          description="Minimal 3 karakter, dipakai saat masuk."
          value={form.username}
          onChange={(event) => update('username')(event.currentTarget.value.toLowerCase())}
          autoCapitalize="none"
          autoComplete="off"
          required
        />
        <PasswordInput
          label={editing === 'new' ? 'Password' : 'Password baru'}
          description={editing === 'new' ? 'Minimal 6 karakter.' : 'Kosongkan kalau tidak diganti.'}
          value={form.password}
          onChange={(event) => update('password')(event.currentTarget.value)}
          autoComplete="new-password"
          required={editing === 'new'}
        />
        <Stack gap={6}>
          <Text fw={600} size="sm" component="span" id="role-label">
            Peran
          </Text>
          <SegmentedControl
            data={ROLES}
            value={form.role}
            onChange={update('role')}
            disabled={isSelf}
            aria-labelledby="role-label"
          />
          <Text size="xs" c="dimmed">
            {isSelf
              ? 'Peran akun sendiri tidak bisa diturunkan.'
              : 'Petugas hanya memanggil antrian. Admin juga bisa mengubah semua pengaturan ini.'}
          </Text>
        </Stack>
        {editing !== 'new' && (
          <Switch
            label="Aktif"
            description={isSelf ? 'Akun sendiri tidak bisa dinonaktifkan.' : 'Akun nonaktif tidak bisa masuk.'}
            checked={form.isActive}
            disabled={isSelf}
            onChange={(event) => update('isActive')(event.currentTarget.checked)}
          />
        )}
      </FormDrawer>
    </>
  )
}
