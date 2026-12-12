import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import IconButton from '../../../components/IconButton/IconButton.jsx'
import CopyButton from '../../../components/CopyButton/CopyButton.jsx'
import useVault from '../../../hooks/useVault.js'
import styles from './RevealPassword.module.css'

// Masked by default; fetches the password only when revealed or copied.
export default function RevealPassword({ entryId }) {
  const { revealPassword } = useVault()
  const [password, setPassword] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  async function fetchPassword() {
    setBusy(true)
    setError(false)
    try {
      return await revealPassword(entryId)
    } catch {
      setError(true)
      return null
    } finally {
      setBusy(false)
    }
  }

  async function toggle() {
    if (password !== null) return setPassword(null)
    const value = await fetchPassword()
    if (value !== null) setPassword(value)
  }

  return (
    <div className={styles.reveal}>
      <span className={`${styles.value} ${password === null ? styles.masked : ''}`}>
        {error ? 'error' : password ?? '••••••••'}
      </span>
      <IconButton icon={password === null ? Eye : EyeOff} label={password === null ? 'Reveal' : 'Hide'} onClick={toggle} disabled={busy} />
      <CopyButton getText={() => password ?? fetchPassword()} label="Copy password" />
    </div>
  )
}
