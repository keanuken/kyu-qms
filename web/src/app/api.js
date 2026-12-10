import { useCallback, useEffect, useState } from 'react'

const TOKEN_KEY = 'kyu.token'

export class ApiError extends Error {
  constructor(status, error) {
    // Pesan dari API sudah berbahasa Indonesia, jadi ditampilkan apa adanya ke pengguna.
    // Kalau ada rincian validasi, rincian itu yang ditampilkan karena lebih spesifik daripada pesan umumnya.
    const details = error?.details?.map((item) => (item.message ? item.message : item)).join('. ')
    super(details || (error?.message ?? 'Server tidak bisa dihubungi'))
    this.status = status
    this.code = error?.code ?? 'NETWORK_ERROR'
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

// raw: true mengembalikan isi respons sebagai ArrayBuffer (misalnya file suara), bukan JSON.
export async function request(path, { method = 'GET', body, raw = false } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, null)
  }

  if (response.status === 204) return null
  if (raw && response.ok) return response.arrayBuffer()
  const payload = await response.json().catch(() => null)
  if (response.ok) return payload

  // Token kedaluwarsa atau akun dinonaktifkan: kembalikan ke layar masuk.
  if (response.status === 401 && token) {
    setToken(null)
    window.dispatchEvent(new Event('kyu:signed-out'))
  }
  throw new ApiError(response.status, payload?.error)
}

export function useResource(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    request(path).then(
      (payload) => active && setState({ data: payload.data, error: null, loading: false }),
      (error) => active && setState((previous) => ({ ...previous, error, loading: false })),
    )
    return () => {
      active = false
    }
  }, [path, version])

  const reload = useCallback(() => setVersion((value) => value + 1), [])
  return { ...state, reload }
}
