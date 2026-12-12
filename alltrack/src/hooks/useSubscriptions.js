import { useCallback, useEffect, useState } from 'react'
import subscriptionsApi from '../api/subscriptions.js'

function sortByCompany(list) {
  return [...list].sort((a, b) => a.company_name.localeCompare(b.company_name))
}

export default function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    subscriptionsApi
      .list({ signal: controller.signal })
      .then((data) => {
        setSubscriptions(sortByCompany(data))
        setStatus('ready')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.message)
        setStatus('error')
      })
    return () => controller.abort()
  }, [reloadKey])

  const refresh = useCallback(() => {
    setStatus('loading')
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  const create = useCallback(async (payload) => {
    const created = await subscriptionsApi.create(payload)
    setSubscriptions((current) => sortByCompany([...current, created]))
    return created
  }, [])

  const update = useCallback(async (id, payload) => {
    const updated = await subscriptionsApi.update(id, payload)
    setSubscriptions((current) => sortByCompany(current.map((s) => (s.id === id ? updated : s))))
    return updated
  }, [])

  const remove = useCallback(async (id) => {
    await subscriptionsApi.remove(id)
    setSubscriptions((current) => current.filter((s) => s.id !== id))
  }, [])

  return { subscriptions, status, error, refresh, create, update, remove }
}
