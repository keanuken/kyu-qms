import { createTheme } from '@mantine/core'

const fontFamily = "Overpass, 'Arial Narrow', sans-serif"

// Biru rambu dari layar TV. Shade 7 = panel (#0b4f9e), dipakai sebagai warna utama.
const kyu = ['#eaf1fa', '#d3e2f4', '#a9c5e9', '#7aa5db', '#5089cf', '#2f72c3', '#1a5fb1', '#0b4f9e', '#094186', '#08356c']

// Abu-abu ditarik sedikit ke biru supaya garis dan teks redup satu keluarga dengan biru rambu.
const gray = ['#f3f6fa', '#eaeff5', '#dce3ec', '#c7d1dd', '#a6b2c1', '#7b8aa0', '#54647a', '#3d4b5e', '#283546', '#132033']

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
  black: '#132033',
  components: {
    // Huruf kapital bawaan badge terasa seperti label sistem; status cukup ditulis biasa.
    Badge: { defaultProps: { tt: 'none', fw: 600 } },
  },
})
