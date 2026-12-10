import { useLayoutEffect, useRef } from 'react'

// Teks dibuat sebesar mungkin (sampai maxSize) tanpa melebihi lebar kotaknya.
// Kalau tetap tidak muat di minSize, teks boleh turun ke baris berikutnya.
export function useFitText(text, maxSize, minSize = () => 0) {
  const boxRef = useRef(null)
  const textRef = useRef(null)

  useLayoutEffect(() => {
    function fit() {
      const box = boxRef.current
      const node = textRef.current
      if (!box || !node) return
      node.style.whiteSpace = 'nowrap'
      node.style.fontSize = '100px'
      const fitted = (box.clientWidth / node.scrollWidth) * 100
      const size = Math.min(maxSize(), fitted)
      const floor = minSize()
      node.style.whiteSpace = size < floor ? 'normal' : 'nowrap'
      node.style.fontSize = `${Math.floor(Math.max(size, floor))}px`
    }
    fit()
    // Ukuran ulang setelah font selesai dimuat, karena lebar huruf berubah.
    if (document.fonts) document.fonts.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [text, maxSize, minSize])

  return { boxRef, textRef }
}
