import { NavLink } from 'react-router-dom'
import styles from './NavItem.module.css'

export default function NavItem({ to, label, icon: Icon, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
    >
      {Icon && <Icon className={styles.icon} size={18} aria-hidden="true" />}
      <span>{label}</span>
    </NavLink>
  )
}
