const fs = require('node:fs')

const ALLOWED_TYPES = ['feat', 'fix', 'refactor', 'docs', 'test', 'chore', 'style', 'perf', 'build', 'ci', 'revert']
const FORBIDDEN_MARKERS = ['co-authored-by', 'claude-session', 'generated with [claude', 'noreply@anthropic.com']

const message = fs.readFileSync(process.argv[2], 'utf8')
const lines = message.split('\n').filter((line) => !line.startsWith('#'))
const title = lines[0].trim()

function fail(reason) {
  console.error(`\n✖ Commit ditolak: ${reason}\n`)
  console.error('Format: <tipe>: <judul singkat bahasa Indonesia>')
  console.error(`Tipe yang boleh: ${ALLOWED_TYPES.join(', ')}`)
  console.error('Contoh: feat: tambah endpoint panggil ulang tiket\n')
  process.exit(1)
}

if (title.startsWith('Merge ')) process.exit(0)

const separatorIndex = title.indexOf(':')
if (separatorIndex === -1) fail('judul harus diawali tipe, misalnya "feat:"')

const type = title.slice(0, separatorIndex).replace('!', '').split('(')[0]
if (!ALLOWED_TYPES.includes(type)) fail(`tipe "${type}" tidak dikenal`)

const subject = title.slice(separatorIndex + 1).trim()
if (subject.length === 0) fail('judul setelah tipe tidak boleh kosong')
if (title.length > 72) fail('judul maksimal 72 karakter')

const lowerMessage = lines.join('\n').toLowerCase()
const marker = FORBIDDEN_MARKERS.find((item) => lowerMessage.includes(item))
if (marker) fail(`dilarang menambahkan atribusi co-author/Claude ("${marker}")`)
