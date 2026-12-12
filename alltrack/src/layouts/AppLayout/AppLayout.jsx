import { Outlet } from 'react-router-dom'
import Sidebar from '../../components/Sidebar/Sidebar.jsx'
import styles from './AppLayout.module.css'

export default function AppLayout() {
  return (
    <div className={styles.shell}>
      <Sidebar />
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}
