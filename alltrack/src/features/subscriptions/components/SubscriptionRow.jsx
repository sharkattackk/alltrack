import { ExternalLink, Pencil, Trash2 } from 'lucide-react'
import IconButton from '../../../components/IconButton/IconButton.jsx'
import StatusBadge from '../../../components/StatusBadge/StatusBadge.jsx'
import PasswordCell from './PasswordCell.jsx'
import { billingCycleLabel } from '../../../config/subscriptions.js'
import { formatCurrency, formatDate } from '../../../utils/format.js'
import styles from './SubscriptionRow.module.css'

export default function SubscriptionRow({ subscription, onEdit, onDelete }) {
  const account = subscription.username || subscription.email

  return (
    <tr>
      <td>
        <div className={styles.company}>
          <span className={styles.name}>{subscription.company_name}</span>
          {subscription.website_url && (
            <a
              href={subscription.website_url}
              target="_blank"
              rel="noreferrer"
              className={styles.link}
              aria-label={`Open ${subscription.company_name} website`}
            >
              <ExternalLink size={14} />
            </a>
          )}
        </div>
        {subscription.description && <div className={styles.muted}>{subscription.description}</div>}
      </td>
      <td>{subscription.category || <span className={styles.muted}>—</span>}</td>
      <td className={styles.numeric}>
        {subscription.is_free ? (
          <StatusBadge tone="neutral">Free</StatusBadge>
        ) : (
          <>
            <div>{formatCurrency(subscription.cost, subscription.currency)}</div>
            <div className={styles.muted}>{billingCycleLabel(subscription.billing_cycle)}</div>
          </>
        )}
      </td>
      <td>{subscription.is_free ? <span className={styles.muted}>—</span> : formatDate(subscription.next_billing_date)}</td>
      <td>
        {subscription.username && <div>{subscription.username}</div>}
        {subscription.email && <div className={styles.muted}>{subscription.email}</div>}
        {!account && <span className={styles.muted}>—</span>}
      </td>
      <td>
        <PasswordCell subscription={subscription} />
      </td>
      <td>
        <StatusBadge tone={subscription.is_active ? 'success' : 'neutral'}>
          {subscription.is_active ? 'Active' : 'Inactive'}
        </StatusBadge>
      </td>
      <td>
        <div className={styles.actions}>
          <IconButton icon={Pencil} label="Edit" onClick={() => onEdit(subscription)} />
          <IconButton icon={Trash2} label="Delete" tone="danger" onClick={() => onDelete(subscription)} />
        </div>
      </td>
    </tr>
  )
}
