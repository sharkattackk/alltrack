import { useState } from 'react'
import { Eye, Plus } from 'lucide-react'
import IconButton from '../../../components/IconButton/IconButton.jsx'
import Button from '../../../components/Button/Button.jsx'
import RevealPassword from '../../passwords/components/RevealPassword.jsx'
import PasswordEntryFormModal from '../../passwords/components/PasswordEntryFormModal.jsx'
import useVault from '../../../hooks/useVault.js'
import { vaultEntryTitle } from '../subscriptionLabels.js'
import styles from './PasswordCell.module.css'

// Shows the vault entry linked to a subscription row, or lets you create one.
export default function PasswordCell({ subscription }) {
  const { locked, entryForSubscription, createEntry } = useVault()
  const [adding, setAdding] = useState(false)

  if (locked) {
    return (
      <div className={styles.cell}>
        <span className={styles.mask} aria-label="Password hidden">
          ••••••••
        </span>
        <IconButton icon={Eye} label="Unlock the vault to reveal" disabled />
      </div>
    )
  }

  const entry = entryForSubscription(subscription.id)
  if (entry) return <RevealPassword entryId={entry.id} />

  return (
    <>
      <Button size="sm" variant="ghost" icon={Plus} onClick={() => setAdding(true)}>
        Add
      </Button>
      <PasswordEntryFormModal
        open={adding}
        defaults={{
          title: vaultEntryTitle(subscription),
          url: subscription.website_url,
          username: subscription.username,
          email: subscription.email,
          subscription_id: subscription.id,
        }}
        onClose={() => setAdding(false)}
        onSubmit={createEntry}
      />
    </>
  )
}
