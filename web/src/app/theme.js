import { createTheme } from '@mantine/core'

const fontFamily = "Overpass, 'Arial Narrow', sans-serif"

// Hijau rambu dari layar TV. Shade 7 = panel (#0a6a42), dipakai sebagai warna utama.
const kyu = ['#e9f5ee', '#d2eadc', '#a6d5ba', '#76bf96', '#4dab77', '#2f9963', '#178352', '#0a6a42', '#085737', '#06432b']

// Abu-abu ditarik sedikit ke hijau supaya garis dan teks redup tidak terasa dingin di samping hijau rambu.
const gray = ['#f5f8f6', '#edf2ef', '#dfe7e2', '#cad6cf', '#a9b8af', '#7d9086', '#56695e', '#405047', '#2b3931', '#17231c']

export const theme = createTheme({
  primaryColor: 'kyu',
  primaryShade: 7,
  colors: { kyu, gray },
  fontFamily,
  fontFamilyMonospace: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
  // Hanya 400, 600, dan 800 yang dipasang; 500 dan 700 bawaan Mantine dipetakan ke sana.
  fontWeights: { regular: '400', medium: '600', bold: '800' },
  headings: { fontFamily, fontWeight: '800' },
  defaultRadius: 'md',
  cursorType: 'pointer',
  black: '#17231c',
  components: {
    // Huruf kapital bawaan badge terasa seperti label sistem; status cukup ditulis biasa.
    Badge: { defaultProps: { tt: 'none', fw: 600 } },
  },
})
