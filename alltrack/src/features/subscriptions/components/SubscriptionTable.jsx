import SubscriptionRow from './SubscriptionRow.jsx'
import styles from './SubscriptionTable.module.css'

export default function SubscriptionTable({ subscriptions, onEdit, onDelete }) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Service</th>
            <th>Category</th>
            <th className={styles.numeric}>Cost</th>
            <th>Next billing</th>
            <th>Account</th>
            <th>Password</th>
            <th>Status</th>
            <th className={styles.actions}>
              <span className={styles.srOnly}>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((subscription) => (
            <SubscriptionRow
              key={subscription.id}
              subscription={subscription}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
