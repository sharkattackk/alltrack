import styles from './Button.module.css'

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  type = 'button',
  ...props
}) {
  return (
    <button type={type} className={`${styles.button} ${styles[variant]} ${styles[size]}`} {...props}>
      {Icon && <Icon size={size === 'sm' ? 14 : 16} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  )
}
