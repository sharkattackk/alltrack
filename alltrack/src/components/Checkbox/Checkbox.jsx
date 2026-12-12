import styles from './Checkbox.module.css'

export default function Checkbox({ label, ...props }) {
  return (
    <label className={styles.checkbox}>
      <input type="checkbox" className={styles.input} {...props} />
      <span>{label}</span>
    </label>
  )
}
