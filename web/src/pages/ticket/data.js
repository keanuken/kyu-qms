// Data untuk halaman pelanggan. Pesan error dari API sudah berbahasa Indonesia, jadi ditampilkan apa adanya.

const LAST_TICKET_KEY = 'kyu.lastTicket'
export const ACTIVE_STATUSES = ['waiting', 'called', 'serving']

async function readError(response) {
  const payload = await response.json().catch(() => null)
  const details = payload?.error?.details?.map((item) => item.message).join('. ')
  return new Error(details || payload?.error?.message || 'Server tidak bisa dihubungi. Coba lagi sebentar.')
}

export async function getJson(path) {
  let response
  try {
    response = await fetch(`/api/v1${path}`)
  } catch {
    throw new Error('Tidak ada koneksi. Periksa internet HP Anda, lalu coba lagi.')
  }
  if (!response.ok) {
    const error = await readError(response)
    error.status = response.status
    throw error
  }
  return (await response.json()).data
}

export async function postJson(path, body) {
  let response
  try {
    response = await fetch(`/api/v1${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Tidak ada koneksi. Periksa internet HP Anda, lalu coba lagi.')
  }
  if (!response.ok) throw await readError(response)
  return (await response.json()).data
}

// Tiket terakhir disimpan di HP supaya refresh atau scan ulang tidak membuat nomor dobel.
export function rememberTicket(ticket) {
  try {
    localStorage.setItem(LAST_TICKET_KEY, JSON.stringify({ publicId: ticket.publicId, code: ticket.code }))
  } catch {
    // Mode privat di beberapa browser menolak localStorage; tiket tetap bisa dilacak lewat URL.
  }
}

export function lastTicket() {
  try {
    return JSON.parse(localStorage.getItem(LAST_TICKET_KEY))
  } catch {
    return null
  }
}
