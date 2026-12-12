import { useState } from 'react'
import { KeyRound, ShieldCheck } from 'lucide-react'
import Card from '../../../components/Card/Card.jsx'
import FormField from '../../../components/FormField/FormField.jsx'
import PasswordInput from '../../../components/PasswordInput/PasswordInput.jsx'
import Button from '../../../components/Button/Button.jsx'
import Alert from '../../../components/Alert/Alert.jsx'
import useVault from '../../../hooks/useVault.js'
import styles from './UnlockVaultCard.module.css'

const MIN_LENGTH = 12

export default function UnlockVaultCard() {
  const { initialized, status, initialize, unlock } = useVault()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const creating = !initialized

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    if (creating) {
      if (password.length < MIN_LENGTH) return setError(`Use at least ${MIN_LENGTH} characters.`)
      if (password !== confirm) return setError('Passwords do not match.')
    }
    setBusy(true)
    try {
      await (creating ? initialize(password) : unlock(password))
      setPassword('')
      setConfirm('')
    } catch (err) {
      setError(err.status === 401 ? 'Wrong master password.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className={styles.card}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.icon}>{creating ? <ShieldCheck size={22} /> : <KeyRound size={22} />}</div>
        <h2 className={styles.title}>{creating ? 'Create your vault' : 'Unlock your vault'}</h2>
        <p className={styles.text}>
          {creating
            ? 'Pick a master password. It encrypts the vault and is never stored anywhere, so there is no way to recover it.'
            : 'Enter your master password to decrypt the vault for this session.'}
        </p>
        {status?.storage === 'local' && (
          <Alert tone="info">No S3 bucket is configured, so the vault only exists on this machine.</Alert>
        )}
        {error && <Alert tone="danger">{error}</Alert>}
        <FormField label="Master password" htmlFor="master_password">
          <PasswordInput
            id="master_password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={busy}
            autoFocus
          />
        </FormField>
        {creating && (
          <FormField label="Confirm master password" htmlFor="master_password_confirm">
            <PasswordInput
              id="master_password_confirm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              disabled={busy}
            />
          </FormField>
        )}
        <Button type="submit" disabled={busy || !password}>
          {busy ? 'Working…' : creating ? 'Create vault' : 'Unlock'}
        </Button>
      </form>
    </Card>
  )
}
