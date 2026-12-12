import styles from './Textarea.module.css'

export default function Textarea({ rows = 3, className = '', ...props }) {
  return <textarea rows={rows} className={`${styles.textarea} ${className}`.trim()} {...props} />
}
