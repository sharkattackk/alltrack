import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import Input from '../Input/Input.jsx'
import styles from './PasswordInput.module.css'

export default function PasswordInput({ className = '', ...props }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className={`${styles.wrapper} ${className}`.trim()}>
      <Input type={visible ? 'text' : 'password'} autoComplete="off" spellCheck={false} {...props} />
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        tabIndex={-1}
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  )
}
