import { useState } from 'react'
import Modal from '../../../components/Modal/Modal.jsx'
import Button from '../../../components/Button/Button.jsx'
import Alert from '../../../components/Alert/Alert.jsx'
import SubscriptionForm from './SubscriptionForm.jsx'

const FORM_ID = 'subscription-form'

export default function SubscriptionFormModal({ open, subscription, onClose, onSubmit, vaultLocked = true, hasStoredPassword = false }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const isEdit = Boolean(subscription)

  async function handleSubmit(payload, extras) {
    setBusy(true)
    setError(null)
    try {
      await onSubmit(payload, extras)
      onClose()
    } catch (err) {
      setError(err.message)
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
      title={isEdit ? `Edit ${subscription.company_name}` : 'Add subscription or account'}
      onClose={handleClose}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} disabled={busy}>
            {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Add subscription'}
          </Button>
        </>
      }
    >
      {error && (
        <div style={{ marginBottom: 16 }}>
          <Alert tone="danger">{error}</Alert>
        </div>
      )}
      <SubscriptionForm
        key={subscription?.id ?? 'new'}
        id={FORM_ID}
        subscription={subscription}
        onSubmit={handleSubmit}
        disabled={busy}
        vaultLocked={vaultLocked}
        hasStoredPassword={hasStoredPassword}
      />
    </Modal>
  )
}
