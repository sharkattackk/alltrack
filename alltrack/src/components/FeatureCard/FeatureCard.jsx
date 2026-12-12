import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import styles from './FeatureCard.module.css'

export default function FeatureCard({ to, icon: Icon, title, description }) {
  return (
    <Link to={to} className={styles.card}>
      <div className={styles.iconWrap}>
        <Icon size={20} aria-hidden="true" />
      </div>
      <div className={styles.text}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </div>
      <ArrowRight size={18} className={styles.arrow} aria-hidden="true" />
    </Link>
  )
}
