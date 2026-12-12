import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import styles from './Alert.module.css'

const ICONS = { info: Info, success: CheckCircle2, danger: AlertCircle }

export default function Alert({ tone = 'info', children }) {
  const Icon = ICONS[tone] ?? Info
  return (
    <div className={`${styles.alert} ${styles[tone]}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <Icon size={16} aria-hidden="true" className={styles.icon} />
      <div>{children}</div>
    </div>
  )
}
