import { useParams } from 'react-router'
import styles from './ticket.module.css'

export default function TrackTicketPage() {
  const { publicId } = useParams()
  return <main className={styles.page}>Lacak tiket {publicId} sedang dikerjakan</main>
}
