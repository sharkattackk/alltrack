import PasswordEntryRow from './PasswordEntryRow.jsx'
import styles from './PasswordEntryTable.module.css'

export default function PasswordEntryTable({ entries, onEdit, onDelete }) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Username</th>
            <th>Email</th>
            <th>Password</th>
            <th>Updated</th>
            <th className={styles.actions}>
              <span className={styles.srOnly}>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <PasswordEntryRow key={entry.id} entry={entry} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
