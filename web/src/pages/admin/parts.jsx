import { useState } from 'react'
import { Alert, Badge, Button, Center, Drawer, Group, Loader, Stack, Text, Title } from '@mantine/core'
import classes from './admin.module.css'

export function PrefixPlate({ prefix, muted = false }) {
  return <span className={muted ? `${classes.plate} ${classes.plateMuted}` : classes.plate}>{prefix}</span>
}

export function ActiveBadge({ active }) {
  return active ? (
    <Badge variant="light">Aktif</Badge>
  ) : (
    <Badge variant="light" color="gray">
      Nonaktif
    </Badge>
  )
}

export function PageHeader({ title, description, action }) {
  return (
    <Group justify="space-between" align="flex-end" mb="lg" wrap="wrap" gap="sm">
      <div>
        <Title order={1} className={classes.pageTitle}>
          {title}
        </Title>
        {description && (
          <Text c="dimmed" mt={4} maw={620}>
            {description}
          </Text>
        )}
      </div>
      {action}
    </Group>
  )
}

// Satu pola untuk semua resource: data belum ada, gagal dimuat, atau siap ditampilkan.
export function ResourceState({ resources, children }) {
  const failed = resources.find((resource) => resource.error && !resource.data)
  if (failed) {
    return (
      <Alert color="red" variant="light" title="Data gagal dimuat">
        <Stack gap="sm" align="flex-start">
          <Text size="sm">{failed.error.message}</Text>
          <Button size="xs" variant="white" color="red.9" onClick={() => resources.forEach((item) => item.reload())}>
            Coba lagi
          </Button>
        </Stack>
      </Alert>
    )
  }
  if (resources.some((resource) => !resource.data)) {
    return (
      <Center py="xl">
        <Loader size="sm" />
      </Center>
    )
  }
  return children()
}

export function FormDrawer({ opened, onClose, title, onSubmit, submitLabel = 'Simpan', canSubmit = true, children }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await onSubmit()
      onClose()
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSaving(false)
    }
  }

  function handleClose() {
    setError(null)
    onClose()
  }

  return (
    <Drawer opened={opened} onClose={handleClose} title={title} position="right" size="md" classNames={{ title: classes.drawerTitle }}>
      {/* Pesan error lama dihapus begitu isian diubah, supaya tidak terbaca sebagai error yang baru. */}
      <form onSubmit={handleSubmit} onChange={() => error && setError(null)}>
        <Stack gap="md">
          {children}
          {error && (
            <Alert color="red" variant="light" role="alert">
              {error}
            </Alert>
          )}
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={handleClose}>
              Batal
            </Button>
            <Button type="submit" loading={saving} disabled={!canSubmit}>
              {submitLabel}
            </Button>
          </Group>
        </Stack>
      </form>
    </Drawer>
  )
}
