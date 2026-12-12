import { ExternalLink, Link2, Pencil, Trash2 } from 'lucide-react'
import IconButton from '../../../components/IconButton/IconButton.jsx'
import StatusBadge from '../../../components/StatusBadge/StatusBadge.jsx'
import RevealPassword from './RevealPassword.jsx'
import { formatDate } from '../../../utils/format.js'
import styles from './PasswordEntryRow.module.css'

export default function PasswordEntryRow({ entry, onEdit, onDelete }) {
  return (
    <tr>
      <td>
        <div className={styles.title}>
          <span className={styles.name}>{entry.title}</span>
          {entry.url && (
            <a href={entry.url} target="_blank" rel="noreferrer" className={styles.link} aria-label={`Open ${entry.title}`}>
              <ExternalLink size={14} />
            </a>
          )}
          {entry.subscription_id && (
            <StatusBadge tone="neutral">
              <Link2 size={11} aria-hidden="true" /> Subscription
            </StatusBadge>
          )}
        </div>
        {entry.notes && <div className={styles.muted}>{entry.notes}</div>}
      </td>
      <td>{entry.username || <span className={styles.muted}>—</span>}</td>
      <td>{entry.email ? <span className={styles.muted}>{entry.email}</span> : <span className={styles.muted}>—</span>}</td>
      <td>
        <RevealPassword entryId={entry.id} />
      </td>
      <td className={styles.muted}>{entry.updated_at ? formatDate(entry.updated_at.slice(0, 10)) : '—'}</td>
      <td>
        <div className={styles.actions}>
          <IconButton icon={Pencil} label="Edit" onClick={() => onEdit(entry)} />
          <IconButton icon={Trash2} label="Delete" tone="danger" onClick={() => onDelete(entry)} />
        </div>
      </td>
    </tr>
  )
}
