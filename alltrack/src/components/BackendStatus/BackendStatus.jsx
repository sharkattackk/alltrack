import useBackendHealth from '../../hooks/useBackendHealth.js'
import StatusBadge from '../StatusBadge/StatusBadge.jsx'
import styles from './BackendStatus.module.css'

function describe({ status, database }) {
  if (status === 'checking') return { tone: 'neutral', label: 'Checking API' }
  if (status === 'offline') return { tone: 'danger', label: 'API offline' }
  if (database === 'connected') return { tone: 'success', label: 'API + DB online' }
  return { tone: 'warning', label: 'API online, DB unavailable' }
}

export default function BackendStatus() {
  const health = useBackendHealth()
  const { tone, label } = describe(health)

  return (
    <div className={styles.status} title="Backend health, polled every 15s">
      <StatusBadge tone={tone}>{label}</StatusBadge>
    </div>
  )
}
