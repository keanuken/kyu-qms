import classes from './PrefixPlate.module.css'

// Pelat prefix layanan, dipakai di admin dan halaman petugas.
export function PrefixPlate({ prefix, muted = false, large = false }) {
  const className = [classes.plate, muted && classes.plateMuted, large && classes.large].filter(Boolean).join(' ')
  return <span className={className}>{prefix}</span>
}
