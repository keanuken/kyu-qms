import { useEffect, useState } from 'react'
import { Alert, Button, Group, Image, Paper, SegmentedControl, Stack, Text, TextInput, Textarea } from '@mantine/core'
import { request } from '../../app/api.js'
import { announce, unlockAudio } from '../tv/announce.js'
import { PageHeader, ResourceState } from './parts.jsx'
import classes from './admin.module.css'

const PRINTER_WIDTHS = [
  { value: '58', label: '58 mm' },
  { value: '80', label: '80 mm' },
]

export default function SettingsPage({ settings }) {
  return (
    <>
      <PageHeader title="Pengaturan" description="Identitas usaha, suara panggilan, dan printer tiket." />
      <ResourceState resources={[settings]}>{() => <SettingsForm settings={settings} />}</ResourceState>
    </>
  )
}

function SettingsForm({ settings }) {
  const [form, setForm] = useState(() => ({ ...settings.data, logoUrl: settings.data.logoUrl ?? '' }))
  const [status, setStatus] = useState({ saving: false, error: null, savedAt: null })
  const [logoBroken, setLogoBroken] = useState(false)

  useEffect(() => setLogoBroken(false), [form.logoUrl])

  const update = (field) => (value) => {
    setForm((previous) => ({ ...previous, [field]: value }))
    setStatus((previous) => ({ ...previous, savedAt: null }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus({ saving: true, error: null, savedAt: null })
    try {
      await request('/settings', {
        method: 'PUT',
        body: {
          businessName: form.businessName,
          logoUrl: form.logoUrl.trim() || null,
          ttsVoice: form.ttsVoice,
          ttsTemplate: form.ttsTemplate,
          printerWidth: Number(form.printerWidth),
        },
      })
      settings.reload()
      setStatus({ saving: false, error: null, savedAt: new Date() })
    } catch (error) {
      setStatus({ saving: false, error: error.message, savedAt: null })
    }
  }

  function tryVoice() {
    unlockAudio()
    announce({ code: 'A-012', servicePointName: 'Loket 1', template: form.ttsTemplate, lang: form.ttsVoice })
  }

  const savedTime =
    status.savedAt && new Intl.DateTimeFormat('id', { hour: '2-digit', minute: '2-digit' }).format(status.savedAt)

  return (
    <form onSubmit={handleSubmit} className={classes.settingsForm}>
      <Paper withBorder radius="md" p="lg">
        <h2 className={classes.sectionTitle}>Usaha</h2>
        <Stack gap="md">
          <TextInput
            label="Nama usaha"
            description="Tampil di layar TV, halaman ambil antrian, dan tiket."
            value={form.businessName}
            onChange={(event) => update('businessName')(event.currentTarget.value)}
            required
          />
          <TextInput
            label="Alamat gambar logo"
            description="Alamat lengkap gambar, diawali https://. Kosongkan kalau tidak pakai logo."
            placeholder="https://"
            type="url"
            value={form.logoUrl}
            onChange={(event) => update('logoUrl')(event.currentTarget.value)}
          />
          {form.logoUrl.trim() && (
            <div className={classes.logoPreview}>
              {logoBroken ? (
                <Text size="sm" className={classes.attention}>
                  Gambar tidak bisa dibuka dari alamat ini.
                </Text>
              ) : (
                <Image src={form.logoUrl} alt="Pratinjau logo" h={48} w="auto" fit="contain" onError={() => setLogoBroken(true)} />
              )}
            </div>
          )}
        </Stack>
      </Paper>

      <Paper withBorder radius="md" p="lg">
        <h2 className={classes.sectionTitle}>Suara panggilan</h2>
        <Stack gap="md">
          <Textarea
            label="Kalimat panggilan"
            description="{code} diganti nomor antrian, {servicePoint} diganti nama loket."
            value={form.ttsTemplate}
            onChange={(event) => update('ttsTemplate')(event.currentTarget.value)}
            autosize
            minRows={2}
            required
          />
          <Group align="flex-end" wrap="wrap">
            <TextInput
              label="Bahasa suara"
              description="Kode bahasa untuk suara browser, misalnya id-ID."
              value={form.ttsVoice}
              onChange={(event) => update('ttsVoice')(event.currentTarget.value)}
              required
              w={240}
            />
            <Button variant="default" onClick={tryVoice}>
              Coba suara
            </Button>
          </Group>
        </Stack>
      </Paper>

      <Paper withBorder radius="md" p="lg">
        <h2 className={classes.sectionTitle}>Printer tiket</h2>
        <Stack gap={6}>
          <Text size="sm" fw={600} id="printer-label">
            Lebar kertas
          </Text>
          <SegmentedControl
            data={PRINTER_WIDTHS}
            value={String(form.printerWidth)}
            onChange={update('printerWidth')}
            aria-labelledby="printer-label"
            className={classes.alignStart}
          />
        </Stack>
      </Paper>

      {status.error && (
        <Alert color="red" variant="light" role="alert">
          {status.error}
        </Alert>
      )}
      <Group>
        <Button type="submit" loading={status.saving}>
          Simpan pengaturan
        </Button>
        {savedTime && (
          <Text size="sm" c="dimmed" role="status">
            Tersimpan pukul {savedTime}.
          </Text>
        )}
      </Group>
    </form>
  )
}
