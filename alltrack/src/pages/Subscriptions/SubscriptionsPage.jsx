import { useState } from 'react'
import { CreditCard, Plus, RefreshCw } from 'lucide-react'
import PageHeader from '../../components/PageHeader/PageHeader.jsx'
import Card from '../../components/Card/Card.jsx'
import EmptyState from '../../components/EmptyState/EmptyState.jsx'
import Button from '../../components/Button/Button.jsx'
import StatCard from '../../components/StatCard/StatCard.jsx'
import Alert from '../../components/Alert/Alert.jsx'
import LoadingState from '../../components/LoadingState/LoadingState.jsx'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog.jsx'
import SegmentedControl from '../../components/SegmentedControl/SegmentedControl.jsx'
import VaultStatusBadge from '../../components/VaultStatusBadge/VaultStatusBadge.jsx'
import SubscriptionTable from '../../features/subscriptions/components/SubscriptionTable.jsx'
import SubscriptionFormModal from '../../features/subscriptions/components/SubscriptionFormModal.jsx'
import computeSubscriptionStats from '../../features/subscriptions/subscriptionStats.js'
import useSubscriptions from '../../hooks/useSubscriptions.js'
import useVault from '../../hooks/useVault.js'
import { DEFAULT_CURRENCY } from '../../config/subscriptions.js'
import { formatCurrency, formatDate } from '../../utils/format.js'
import styles from './SubscriptionsPage.module.css'

const FILTERS = {
  all: () => true,
  paid: (s) => !s.is_free,
  free: (s) => s.is_free,
}

export default function SubscriptionsPage() {
  const { subscriptions, status, error, refresh, create, update, remove } = useSubscriptions()
  const vault = useVault()
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null) // null | 'new' | subscription
  const [deleting, setDeleting] = useState(null) // null | subscription
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const stats = computeSubscriptionStats(subscriptions)
  const currency = subscriptions.find((s) => !s.is_free)?.currency ?? DEFAULT_CURRENCY
  const visible = subscriptions.filter(FILTERS[filter])

  const filterOptions = [
    { value: 'all', label: 'All', count: stats.totalCount },
    { value: 'paid', label: 'Paid', count: stats.totalCount - stats.freeCount },
    { value: 'free', label: 'Free accounts', count: stats.freeCount },
  ]

  async function handleSubmit(payload, { password } = {}) {
    const saved = editing === 'new' ? await create(payload) : await update(editing.id, payload)
    if (password) {
      try {
        await vault.saveSubscriptionPassword(saved, password)
      } catch (err) {
        throw new Error(`Saved, but the password could not be stored in the vault: ${err.message}`, { cause: err })
      }
    }
    return saved
  }

  async function handleDelete() {
    setDeleteBusy(true)
    setDeleteError(null)
    try {
      await remove(deleting.id)
      setDeleting(null)
    } catch (err) {
      setDeleteError(err.message)
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Subscriptions & Accounts"
        description="Recurring charges, renewals, and the logins you would otherwise forget."
        actions={
          <>
            <VaultStatusBadge locked={vault.locked} />
            <Button variant="secondary" icon={RefreshCw} onClick={refresh} disabled={status === 'loading'}>
              Refresh
            </Button>
            <Button icon={Plus} onClick={() => setEditing('new')}>
              Add
            </Button>
          </>
        }
      />

      <div className={styles.stats}>
        <StatCard label="Monthly total" value={formatCurrency(stats.monthlyTotal, currency)} hint="Active paid, normalised" />
        <StatCard label="Yearly total" value={formatCurrency(stats.yearlyTotal, currency)} />
        <StatCard label="Paid subscriptions" value={String(stats.paidCount)} hint="Active" />
        <StatCard label="Free accounts" value={String(stats.freeCount)} />
        <StatCard
          label="Next renewal"
          value={stats.nextRenewal ? formatDate(stats.nextRenewal.next_billing_date) : '—'}
          hint={stats.nextRenewal?.company_name}
        />
      </div>

      {deleteError && <Alert tone="danger">{deleteError}</Alert>}

      <Card
        title="Everything"
        actions={<SegmentedControl label="Filter" options={filterOptions} value={filter} onChange={setFilter} />}
      >
        {status === 'loading' && <LoadingState label="Loading…" />}
        {status === 'error' && (
          <EmptyState
            icon={CreditCard}
            title="Could not load"
            description={error}
            action={
              <Button variant="secondary" icon={RefreshCw} onClick={refresh}>
                Try again
              </Button>
            }
          />
        )}
        {status === 'ready' && subscriptions.length === 0 && (
          <EmptyState
            icon={CreditCard}
            title="Nothing tracked yet"
            description="Add paid subscriptions to see totals and renewals, or free accounts so you never lose a login again."
            action={
              <Button icon={Plus} onClick={() => setEditing('new')}>
                Add your first one
              </Button>
            }
          />
        )}
        {status === 'ready' && subscriptions.length > 0 && visible.length === 0 && (
          <EmptyState
            icon={CreditCard}
            title={filter === 'free' ? 'No free accounts yet' : 'No paid subscriptions yet'}
            description="Switch the filter or add one."
          />
        )}
        {status === 'ready' && visible.length > 0 && (
          <SubscriptionTable subscriptions={visible} onEdit={setEditing} onDelete={setDeleting} />
        )}
      </Card>

      <SubscriptionFormModal
        open={editing !== null}
        subscription={editing === 'new' ? null : editing}
        onClose={() => setEditing(null)}
        onSubmit={handleSubmit}
        vaultLocked={vault.locked}
        hasStoredPassword={editing !== null && editing !== 'new' && Boolean(vault.entryForSubscription(editing.id))}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete"
        message={deleting ? `Delete ${deleting.company_name}? This cannot be undone.` : ''}
        confirmLabel="Delete"
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleteBusy) {
            setDeleting(null)
            setDeleteError(null)
          }
        }}
      />
    </>
  )
}
