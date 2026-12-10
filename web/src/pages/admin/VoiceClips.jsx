import { useState } from 'react'
import { Badge, Button, FileButton, Group, Progress, Stack, Text } from '@mantine/core'
import { getToken, request, useResource } from '../../app/api.js'
import classes from './admin.module.css'

const NUMBER_HINTS = {
  digits: 'Nomor dibaca per angka, jadi cukup nol sampai sembilan.',
  number: 'Cukup 18 kata ini untuk membaca nomor 0 sampai 9999.',
}

const GROUPS = [
  { key: 'sentence', title: 'Kalimat', hint: 'Bagian tetap dari kalimat panggilan.' },
  { key: 'letter', title: 'Huruf', hint: 'Huruf prefix layanan yang aktif.' },
  { key: 'number', title: 'Angka' },
  { key: 'servicePoint', title: 'Loket', hint: 'Satu klip per loket, atau kata per kata (misalnya "loket" + "satu").' },
]

// Semua klip diseragamkan ke WAV mono 22,05 kHz 16-bit supaya server bisa menyambungnya
// tanpa mengubah format, apa pun file aslinya (mp3, m4a, wav stereo, dsb.).
const SAMPLE_RATE = 22050

async function toWav(file) {
  const context = new AudioContext()
  let decoded
  try {
    decoded = await context.decodeAudioData(await file.arrayBuffer())
  } finally {
    context.close()
  }
  const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * SAMPLE_RATE), SAMPLE_RATE)
  const source = offline.createBufferSource()
  source.buffer = decoded
  source.connect(offline.destination)
  source.start()
  const samples = (await offline.startRendering()).getChannelData(0)

  const buffer = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(buffer)
  const ascii = (offset, text) => [...text].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)))
  ascii(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  ascii(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, SAMPLE_RATE, true)
  view.setUint32(28, SAMPLE_RATE * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  ascii(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((sample, index) => view.setInt16(44 + index * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true))
  return buffer
}

// Nama file menjadi nama klip: "Nomor Antrian.mp3" -> "nomor-antrian", sama seperti aturan di server.
function clipNameFromFile(fileName) {
  const dot = fileName.lastIndexOf('.')
  const base = (dot > 0 ? fileName.slice(0, dot) : fileName).toLowerCase()
  const parts = []
  let current = ''
  for (const char of base) {
    if ((char >= 'a' && char <= 'z') || (char >= '0' && char <= '9')) {
      current += char
    } else if (current) {
      parts.push(current)
      current = ''
    }
  }
  if (current) parts.push(current)
  return parts.join('-')
}

async function uploadClip(name, file) {
  const response = await fetch(`/api/v1/tts/clips/${name}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'audio/wav' },
    body: await toWav(file),
  })
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    throw new Error(payload?.error?.message ?? 'Klip gagal diunggah')
  }
}

export function VoiceClips({ template, numberStyle }) {
  const clips = useResource(`/tts/clips?template=${encodeURIComponent(template)}&numberStyle=${numberStyle}`)
  const [busy, setBusy] = useState(null)
  const [message, setMessage] = useState(null)

  async function uploadMany(files) {
    if (!files.length) return
    setBusy('many')
    setMessage(null)
    const failed = []
    for (const file of files) {
      const name = clipNameFromFile(file.name)
      try {
        if (!name) throw new Error('nama file kosong')
        await uploadClip(name, file)
      } catch (error) {
        failed.push(`${file.name} (${error.message})`)
      }
    }
    setBusy(null)
    setMessage(
      failed.length
        ? { error: true, text: `Gagal diunggah: ${failed.join(', ')}.` }
        : { error: false, text: `${files.length} klip tersimpan.` },
    )
    clips.reload()
  }

  async function uploadOne(name, file) {
    if (!file) return
    setBusy(name)
    setMessage(null)
    try {
      await uploadClip(name, file)
      setMessage({ error: false, text: `Klip "${name}" tersimpan.` })
    } catch (error) {
      setMessage({ error: true, text: `Klip "${name}" gagal: ${error.message}` })
    }
    setBusy(null)
    clips.reload()
  }

  async function play(name) {
    const audio = await request(`/tts/clips/${name}`, { raw: true })
    const url = URL.createObjectURL(new Blob([audio], { type: 'audio/wav' }))
    const player = new Audio(url)
    player.onended = () => URL.revokeObjectURL(url)
    player.play()
  }

  const list = clips.data ?? []
  const ready = list.filter((clip) => clip.ready).length

  return (
    <Stack gap="md">
      <Text size="sm" c="dimmed">
        Rekam suara penyiar sekali (atau minta pengisi suara), lalu Kyu menyambung klip-klip ini untuk setiap
        panggilan. Selama klip belum lengkap, panggilan memakai Piper atau suara browser.
      </Text>
      {list.length > 0 && (
        <Stack gap={6}>
          <Text size="sm" fw={600}>
            {ready} dari {list.length} klip siap
          </Text>
          <Progress value={(ready / list.length) * 100} aria-label="Kelengkapan klip" />
        </Stack>
      )}
      <Group gap="sm" wrap="wrap">
        <FileButton onChange={uploadMany} accept="audio/*" multiple>
          {(props) => (
            <Button {...props} variant="default" loading={busy === 'many'}>
              Unggah beberapa file
            </Button>
          )}
        </FileButton>
        <Text size="sm" c="dimmed">
          Nama file menjadi nama klip, misalnya <code>nomor-antrian.mp3</code> atau <code>dua.wav</code>.
        </Text>
      </Group>
      {message && (
        <Text size="sm" className={message.error ? classes.attention : undefined} role="status">
          {message.text}
        </Text>
      )}
      {GROUPS.map((group) => {
        const items = list.filter((clip) => clip.group === group.key)
        if (!items.length) return null
        return (
          <div key={group.key}>
            <Text fw={800}>{group.title}</Text>
            <Text size="sm" c="dimmed" mb={6}>
              {group.hint ?? NUMBER_HINTS[numberStyle]}
            </Text>
            <ul className={classes.clipList}>
              {items.map((clip) => (
                <li key={clip.name} className={classes.clipRow}>
                  <div className={classes.clipName}>
                    <Text fw={600}>{clip.label}</Text>
                    <Text size="xs" c="dimmed">
                      <code>{clip.name}</code>
                    </Text>
                  </div>
                  <Badge variant="light" color={clip.ready ? 'kyu' : 'gray'}>
                    {clip.ready ? (clip.recorded ? 'Siap' : 'Siap, kata per kata') : 'Belum ada'}
                  </Badge>
                  <Group gap={6} wrap="nowrap">
                    {clip.recorded && (
                      <Button variant="subtle" size="compact-sm" onClick={() => play(clip.name)}>
                        Dengar
                      </Button>
                    )}
                    <FileButton onChange={(file) => uploadOne(clip.name, file)} accept="audio/*">
                      {(props) => (
                        <Button {...props} variant="default" size="compact-sm" loading={busy === clip.name}>
                          {clip.recorded ? 'Ganti' : 'Unggah'}
                        </Button>
                      )}
                    </FileButton>
                  </Group>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </Stack>
  )
}
