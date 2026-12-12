import { useCallback, useEffect, useMemo, useState } from 'react'
import passwordsApi from '../api/passwords.js'
import VaultContext from './vaultContext.js'
import { vaultEntryTitle } from '../features/subscriptions/subscriptionLabels.js'

function sortByTitle(list) {
  return [...list].sort((a, b) => a.title.localeCompare(b.title))
}

// Shares vault state (locked/unlocked, entries) across every page that needs it.
export default function VaultProvider({ children }) {
  const [status, setStatus] = useState(null) // server status object, null until first fetch
  const [phase, setPhase] = useState('checking') // checking | ready | error
  const [error, setError] = useState(null)
  const [entries, setEntries] = useState([])
  const [entriesPhase, setEntriesPhase] = useState('idle') // idle | loading | ready | error
  const [entriesError, setEntriesError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const applyStatus = useCallback((next) => {
    setStatus(next)
    setPhase('ready')
    setError(null)
    if (next.locked) {
      setEntries([])
      setEntriesPhase('idle')
    } else {
      setEntriesPhase('loading')
    }
  }, [])

  const markLocked = useCallback(() => {
    setStatus((current) => (current ? { ...current, locked: true, entry_count: null } : current))
    setEntries([])
    setEntriesPhase('idle')
  }, [])

  // Runs an API call and drops back to the locked state if the backend auto-locked.
  const guarded = useCallback(
    async (fn) => {
      try {
        return await fn()
      } catch (err) {
        if (err.status === 423) markLocked()
        throw err
      }
    },
    [markLocked],
  )

  useEffect(() => {
    const controller = new AbortController()
    passwordsApi
      .status({ signal: controller.signal })
      .then(applyStatus)
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.message)
        setPhase('error')
      })
    return () => controller.abort()
  }, [applyStatus])

  useEffect(() => {
    if (!status || status.locked) return undefined
    const controller = new AbortController()
    passwordsApi
      .listEntries({ signal: controller.signal })
      .then((data) => {
        setEntries(sortByTitle(data))
        setEntriesPhase('ready')
        setEntriesError(null)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        if (err.status === 423) {
          markLocked()
          return
        }
        setEntriesError(err.message)
        setEntriesPhase('error')
      })
    return () => controller.abort()
  }, [status, reloadKey, markLocked])

  const bumpCount = useCallback((delta) => {
    setStatus((current) =>
      current && current.entry_count != null ? { ...current, entry_count: current.entry_count + delta } : current,
    )
  }, [])

  const initialize = useCallback(async (masterPassword) => applyStatus(await passwordsApi.initialize(masterPassword)), [applyStatus])
  const unlock = useCallback(async (masterPassword) => applyStatus(await passwordsApi.unlock(masterPassword)), [applyStatus])
  const lock = useCallback(async () => applyStatus(await passwordsApi.lock()), [applyStatus])
  const sync = useCallback(async () => applyStatus(await guarded(() => passwordsApi.sync())), [applyStatus, guarded])
  const refreshStatus = useCallback(async () => applyStatus(await passwordsApi.status()), [applyStatus])

  const refreshEntries = useCallback(() => {
    setEntriesPhase('loading')
    setReloadKey((key) => key + 1)
  }, [])

  const createEntry = useCallback(
    async (payload) => {
      const created = await guarded(() => passwordsApi.createEntry(payload))
      setEntries((current) => sortByTitle([...current, created]))
      bumpCount(1)
      return created
    },
    [guarded, bumpCount],
  )

  const updateEntry = useCallback(
    async (id, payload) => {
      const updated = await guarded(() => passwordsApi.updateEntry(id, payload))
      setEntries((current) => sortByTitle(current.map((e) => (e.id === id ? updated : e))))
      return updated
    },
    [guarded],
  )

  const deleteEntry = useCallback(
    async (id) => {
      await guarded(() => passwordsApi.deleteEntry(id))
      setEntries((current) => current.filter((e) => e.id !== id))
      bumpCount(-1)
    },
    [guarded, bumpCount],
  )

  const revealPassword = useCallback(
    async (id) => (await guarded(() => passwordsApi.revealPassword(id))).password,
    [guarded],
  )

  const entryForSubscription = useCallback(
    (subscriptionId) => entries.find((e) => e.subscription_id === subscriptionId) ?? null,
    [entries],
  )

  // Creates or updates the vault entry linked to a subscription row.
  const saveSubscriptionPassword = useCallback(
    async (subscription, password) => {
      const details = {
        title: vaultEntryTitle(subscription),
        url: subscription.website_url,
        username: subscription.username,
        email: subscription.email,
        subscription_id: subscription.id,
      }
      const existing = entryForSubscription(subscription.id)
      return existing
        ? updateEntry(existing.id, { ...details, password })
        : createEntry({ ...details, password })
    },
    [entryForSubscription, createEntry, updateEntry],
  )

  const value = useMemo(
    () => ({
      phase,
      error,
      status,
      locked: status?.locked ?? true,
      initialized: status?.initialized ?? false,
      entries,
      entriesPhase,
      entriesError,
      initialize,
      unlock,
      lock,
      sync,
      refreshStatus,
      refreshEntries,
      createEntry,
      updateEntry,
      deleteEntry,
      revealPassword,
      entryForSubscription,
      saveSubscriptionPassword,
    }),
    [
      phase,
      error,
      status,
      entries,
      entriesPhase,
      entriesError,
      initialize,
      unlock,
      lock,
      sync,
      refreshStatus,
      refreshEntries,
      createEntry,
      updateEntry,
      deleteEntry,
      revealPassword,
      entryForSubscription,
      saveSubscriptionPassword,
    ],
  )

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>
}
