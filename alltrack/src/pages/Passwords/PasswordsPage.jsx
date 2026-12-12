import { useState } from 'react'
import { Cloud, CloudOff, KeyRound, Lock, Plus, RefreshCw } from 'lucide-react'
import PageHeader from '../../components/PageHeader/PageHeader.jsx'
import Card from '../../components/Card/Card.jsx'
import EmptyState from '../../components/EmptyState/EmptyState.jsx'
import Button from '../../components/Button/Button.jsx'
import Alert from '../../components/Alert/Alert.jsx'
import LoadingState from '../../components/LoadingState/LoadingState.jsx'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog.jsx'
import StatusBadge from '../../components/StatusBadge/StatusBadge.jsx'
import VaultStatusBadge from '../../components/VaultStatusBadge/VaultStatusBadge.jsx'
import UnlockVaultCard from '../../features/passwords/components/UnlockVaultCard.jsx'
import PasswordEntryTable from '../../features/passwords/components/PasswordEntryTable.jsx'
import PasswordEntryFormModal from '../../features/passwords/components/PasswordEntryFormModal.jsx'
import useVault from '../../hooks/useVault.js'
import useSubscriptions from '../../hooks/useSubscriptions.js'
import styles from './PasswordsPage.module.css'

function StorageBadge({ status, onSync, syncing }) {
  if (status.storage !== 's3') return <StatusBadge tone="neutral">Local only</StatusBadge>
  if (status.pending_upload) {
    return (
      <span className={styles.storage}>
        <StatusBadge tone="warning">
          <CloudOff size={12} aria-hidden="true" /> Upload pending
        </StatusBadge>
        <Button size="sm" variant="secondary" icon={RefreshCw} onClick={onSync} disabled={syncing}>
          Retry
        </Button>
      </span>
    )
  }
  return (
    <StatusBadge tone="success">
      <Cloud size={12} aria-hidden="true" /> Synced to S3
    </StatusBadge>
  )
}

export default function PasswordsPage() {
  const vault = useVault()
  const { subscriptions } = useSubscriptions()
  const [editing, setEditing] = useState(null) // null | 'new' | entry
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [pageError, setPageError] = useState(null)
  const [syncing, setSyncing] = useState(false)

  async function run(action) {
    setPageError(null)
    try {
      await action()
    } catch (err) {
      setPageError(err.message)
    }
  }

  async function handleDelete() {
    setDeleteBusy(true)
    await run(async () => {
      await vault.deleteEntry(deleting.id)
      setDeleting(null)
    })
    setDeleteBusy(false)
  }

  async function handleSync() {
    setSyncing(true)
    await run(vault.sync)
    setSyncing(false)
  }

  function handleSubmit(payload) {
    return editing === 'new' ? vault.createEntry(payload) : vault.updateEntry(editing.id, payload)
  }

  const unlocked = vault.phase === 'ready' && !vault.locked

  return (
    <>
      <PageHeader
        title="Passwords"
        description="A KeePass vault, encrypted with your master password and mirrored to S3."
        actions={
          vault.phase === 'ready' && (
            <>
              <VaultStatusBadge locked={vault.locked} />
              {unlocked && <StorageBadge status={vault.status} onSync={handleSync} syncing={syncing} />}
              {unlocked && (
                <Button variant="secondary" icon={Lock} onClick={() => run(vault.lock)}>
                  Lock
                </Button>
              )}
              {unlocked && (
                <Button icon={Plus} onClick={() => setEditing('new')}>
                  Add password
                </Button>
              )}
            </>
          )
        }
      />

      {pageError && <Alert tone="danger">{pageError}</Alert>}

      {vault.phase === 'checking' && <LoadingState label="Checking vault…" />}

      {vault.phase === 'error' && (
        <Card>
          <EmptyState
            icon={KeyRound}
            title="Could not reach the vault"
            description={vault.error}
            action={
              <Button variant="secondary" icon={RefreshCw} onClick={() => run(vault.refreshStatus)}>
                Try again
              </Button>
            }
          />
        </Card>
      )}

      {vault.phase === 'ready' && vault.locked && <UnlockVaultCard />}

      {unlocked && (
        <Card
          title="Entries"
          actions={
            <Button size="sm" variant="ghost" icon={RefreshCw} onClick={vault.refreshEntries} disabled={vault.entriesPhase === 'loading'}>
              Refresh
            </Button>
          }
        >
          {vault.entriesPhase === 'loading' && <LoadingState label="Decrypting entries…" />}
          {vault.entriesPhase === 'error' && (
            <EmptyState icon={KeyRound} title="Could not load entries" description={vault.entriesError} />
          )}
          {vault.entriesPhase === 'ready' && vault.entries.length === 0 && (
            <EmptyState
              icon={KeyRound}
              title="Vault is empty"
              description="Add a password here, or set one from the Subscriptions & Accounts table to link it to that row."
              action={
                <Button icon={Plus} onClick={() => setEditing('new')}>
                  Add your first password
                </Button>
              }
            />
          )}
          {vault.entriesPhase === 'ready' && vault.entries.length > 0 && (
            <PasswordEntryTable entries={vault.entries} onEdit={setEditing} onDelete={setDeleting} />
          )}
        </Card>
      )}

      <PasswordEntryFormModal
        open={editing !== null}
        entry={editing === 'new' ? null : editing}
        subscriptions={subscriptions}
        onClose={() => setEditing(null)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete password"
        message={deleting ? `Delete the vault entry for ${deleting.title}? This cannot be undone.` : ''}
        confirmLabel="Delete"
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => !deleteBusy && setDeleting(null)}
      />
    </>
  )
}
