import { useState } from 'react'
import Modal from '../../../components/Modal/Modal.jsx'
import Button from '../../../components/Button/Button.jsx'
import Alert from '../../../components/Alert/Alert.jsx'
import PasswordEntryForm from './PasswordEntryForm.jsx'

const FORM_ID = 'password-entry-form'

export default function PasswordEntryFormModal({ open, entry, defaults, subscriptions, onClose, onSubmit }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const isEdit = Boolean(entry)

  async function handleSubmit(payload) {
    setBusy(true)
    setError(null)
    try {
      await onSubmit(payload)
      onClose()
    } catch (err) {
      setError(err.status === 423 ? 'The vault locked itself. Unlock it and try again.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  function handleClose() {
    if (busy) return
    setError(null)
    onClose()
  }

  return (
    <Modal
      open={open}
      title={isEdit ? `Edit ${entry.title}` : 'Add password'}
      onClose={handleClose}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} disabled={busy}>
            {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Add to vault'}
          </Button>
        </>
      }
    >
      {error && (
        <div style={{ marginBottom: 16 }}>
          <Alert tone="danger">{error}</Alert>
        </div>
      )}
      <PasswordEntryForm
        key={entry?.id ?? 'new'}
        id={FORM_ID}
        entry={entry}
        defaults={defaults}
        subscriptions={subscriptions}
        onSubmit={handleSubmit}
        disabled={busy}
      />
    </Modal>
  )
}
