import navigation from '../../config/navigation.js'
import NavItem from '../NavItem/NavItem.jsx'
import BackendStatus from '../BackendStatus/BackendStatus.jsx'
import styles from './Sidebar.module.css'

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden="true" />
        <span className={styles.brandName}>alltrack</span>
      </div>

      <nav className={styles.nav} aria-label="Primary">
        {navigation.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}
      </nav>

      <div className={styles.footer}>
        <BackendStatus />
      </div>
    </aside>
  )
}
