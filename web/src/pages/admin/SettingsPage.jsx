import { useEffect, useState } from 'react'
import { Alert, Button, Group, Image, Paper, SegmentedControl, Select, Stack, Text, TextInput, Textarea } from '@mantine/core'
import { request, useResource } from '../../app/api.js'
import { announce, unlockAudio } from '../tv/announce.js'
import { PageHeader, ResourceState } from './parts.jsx'
import { VoiceClips } from './VoiceClips.jsx'
import classes from './admin.module.css'

const TTS_ENGINES = [
  { value: 'clips', label: 'Rekaman' },
  { value: 'piper', label: 'Piper' },
  { value: 'browser', label: 'Suara browser' },
]

const ENGINE_HINTS = {
  clips: 'Klip suara penyiar yang direkam disambung menjadi kalimat panggilan, seperti mesin antrian di bank.',
  piper: 'Suara dibuat di komputer server dengan Piper, sama di semua TV dan HP. Kalau Piper gagal, TV memakai suara browser.',
  browser: 'Suara bawaan browser di perangkat TV. Mutunya bergantung perangkat, di TV box biasanya terdengar seperti robot.',
}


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

const NUMBER_STYLES = [
  { value: 'digits', label: 'Per angka' },
  { value: 'number', label: 'Sebagai bilangan' },
]

function numberStyleHint(style, code) {
  const prefix = code.split('-')[0].split('').join(' ')
  if (style === 'number') {
    return `${code} dibaca “${prefix} dua belas”. Hindari nama loket yang mirip kode, misalnya SB-1, karena nomor SB-001 akan terdengar sama dengan loketnya.`
  }
  return `${code} dibaca “${prefix} nol satu dua”, sama persis dengan yang tertulis di layar.`
}

function SettingsForm({ settings }) {
  const [form, setForm] = useState(() => ({ ...settings.data, logoUrl: settings.data.logoUrl ?? '' }))
  const [status, setStatus] = useState({ saving: false, error: null, savedAt: null })
  const [logoBroken, setLogoBroken] = useState(false)
  const [previewError, setPreviewError] = useState(null)
  const voices = useResource('/tts/voices')
  const services = useResource('/services')
  const points = useResource('/service-points')
  // Contoh panggilan memakai layanan dan loket yang benar-benar ada, supaya klip yang dicoba sama dengan klip yang dipakai.
  const sampleCall = {
    code: `${services.data?.find((service) => service.isActive)?.prefix ?? 'A'}-012`,
    servicePointName: points.data?.find((point) => point.isActive)?.name ?? 'Loket 1',
  }
  const voiceOptions = (voices.data ?? []).map((voice) => ({
    value: voice.id,
    label: [voice.language, voice.quality].some(Boolean)
      ? `${voice.name} (${[voice.language, voice.quality].filter(Boolean).join(', ')})`
      : voice.name,
  }))

  useEffect(() => setLogoBroken(false), [form.logoUrl])

  const update = (field) => (value) => {
    setForm((previous) => ({ ...previous, [field]: value }))
    setStatus((previous) => ({ ...previous, savedAt: null }))
    setPreviewError(null)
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
          ttsEngine: form.ttsEngine,
          ttsPiperVoice: form.ttsPiperVoice || null,
          ttsVoice: form.ttsVoice,
          ttsTemplate: form.ttsTemplate,
          ttsNumberStyle: form.ttsNumberStyle,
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
    setPreviewError(null)
    let fetchAudio
    if (form.ttsEngine !== 'browser') {
      const audio = request('/tts/preview', {
        method: 'POST',
        body: {
          engine: form.ttsEngine,
          template: form.ttsTemplate,
          code: sampleCall.code,
          servicePoint: sampleCall.servicePointName,
          voice: form.ttsPiperVoice || null,
          numberStyle: form.ttsNumberStyle,
        },
        raw: true,
      })
      audio.catch((error) => setPreviewError(`${error.message} Contoh ini memakai suara browser.`))
      fetchAudio = () => audio
    }
    announce({
      ...sampleCall,
      template: form.ttsTemplate,
      lang: form.ttsVoice,
      engine: form.ttsEngine,
      numberStyle: form.ttsNumberStyle,
      fetchAudio,
    })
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
          <Stack gap={6}>
            <Text size="sm" fw={600} id="tts-number-label">
              Cara membaca nomor
            </Text>
            <SegmentedControl
              data={NUMBER_STYLES}
              value={form.ttsNumberStyle}
              onChange={update('ttsNumberStyle')}
              aria-labelledby="tts-number-label"
              className={classes.alignStart}
            />
            <Text size="sm" c="dimmed">
              {numberStyleHint(form.ttsNumberStyle, sampleCall.code)}
            </Text>
          </Stack>
          <Stack gap={6}>
            <Text size="sm" fw={600} id="tts-engine-label">
              Sumber suara
            </Text>
            <SegmentedControl
              data={TTS_ENGINES}
              value={form.ttsEngine}
              onChange={update('ttsEngine')}
              aria-labelledby="tts-engine-label"
              className={classes.alignStart}
            />
            <Text size="sm" c="dimmed">
              {ENGINE_HINTS[form.ttsEngine]}
            </Text>
          </Stack>
          {form.ttsEngine === 'piper' && voices.data?.length === 0 && (
            <Alert variant="light" title="Model suara Piper belum terpasang">
              Pasang Piper dan unduh model suara Bahasa Indonesia ke folder suara server (lihat README bagian Suara
              panggilan). Sampai itu, layar TV memakai suara browser.
            </Alert>
          )}
          <Group align="flex-end" wrap="wrap">
            {form.ttsEngine === 'piper' && voices.data?.length > 0 && (
              <Select
                label="Suara Piper"
                data={voiceOptions}
                value={form.ttsPiperVoice ?? voiceOptions[0]?.value ?? null}
                onChange={update('ttsPiperVoice')}
                allowDeselect={false}
                w={320}
              />
            )}
            {form.ttsEngine === 'browser' && (
              <TextInput
                label="Bahasa suara"
                description="Kode bahasa untuk suara browser, misalnya id-ID."
                value={form.ttsVoice}
                onChange={(event) => update('ttsVoice')(event.currentTarget.value)}
                required
                w={240}
              />
            )}
            <Button variant="default" onClick={tryVoice}>
              Coba suara
            </Button>
          </Group>
          {previewError && (
            <Text size="sm" className={classes.attention} role="alert">
              {previewError}
            </Text>
          )}
          {form.ttsEngine === 'clips' && (
            <VoiceClips template={settings.data.ttsTemplate} numberStyle={settings.data.ttsNumberStyle} />
          )}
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
