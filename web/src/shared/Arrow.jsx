// Panah rambu petunjuk jurusan. Dipakai di layar TV dan halaman lacak pelanggan.
export function Arrow({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 80" aria-hidden="true">
      <path d="M4 30h70V6l44 34-44 34V50H4z" fill="currentColor" />
    </svg>
  )
}
