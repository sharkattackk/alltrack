import styles from './StatusBadge.module.css'

const TONES = ['neutral', 'success', 'warning', 'danger']

export default function StatusBadge({ tone = 'neutral', children }) {
  const safeTone = TONES.includes(tone) ? tone : 'neutral'
  return (
    <span className={`${styles.badge} ${styles[safeTone]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {children}
    </span>
  )
}
