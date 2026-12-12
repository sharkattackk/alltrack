import styles from './IconButton.module.css'

export default function IconButton({ icon: Icon, label, tone = 'default', size = 16, ...props }) {
  return (
    <button type="button" className={`${styles.button} ${styles[tone]}`} aria-label={label} title={label} {...props}>
      <Icon size={size} aria-hidden="true" />
    </button>
  )
}
