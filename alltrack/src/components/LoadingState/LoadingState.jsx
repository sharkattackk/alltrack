import { Loader2 } from 'lucide-react'
import styles from './LoadingState.module.css'

export default function LoadingState({ label = 'Loading…' }) {
  return (
    <div className={styles.loading} role="status">
      <Loader2 size={20} className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
