import { Lock, LockOpen } from 'lucide-react'
import StatusBadge from '../StatusBadge/StatusBadge.jsx'
import styles from './VaultStatusBadge.module.css'

export default function VaultStatusBadge({ locked = true }) {
  const Icon = locked ? Lock : LockOpen
  return (
    <span className={styles.badge} title="Password manager coming soon">
      <StatusBadge tone={locked ? 'warning' : 'success'}>
        <Icon size={12} aria-hidden="true" className={styles.icon} />
        {locked ? 'Vault locked' : 'Vault open'}
      </StatusBadge>
    </span>
  )
}
