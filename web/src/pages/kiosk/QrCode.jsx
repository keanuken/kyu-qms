import { useMemo } from 'react'
import qrcode from 'qrcode-generator'

// Zona sepi 4 modul sesuai standar QR, supaya kamera HP murah tetap bisa membacanya.
const QUIET = 4

export function QrCode({ value, label, className }) {
  const { path, size } = useMemo(() => {
    const qr = qrcode(0, 'M')
    qr.addData(value)
    qr.make()
    const count = qr.getModuleCount()
    let d = ''
    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (qr.isDark(row, col)) d += `M${col + QUIET} ${row + QUIET}h1v1h-1z`
      }
    }
    return { path: d, size: count + QUIET * 2 }
  }, [value])

  return (
    <svg
      className={className}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="#ffffff" />
      <path d={path} fill="#061b36" />
    </svg>
  )
}
