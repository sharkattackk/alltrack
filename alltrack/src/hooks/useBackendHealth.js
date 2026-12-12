import { useEffect, useState } from 'react'
import getHealth from '../api/health.js'

const POLL_INTERVAL_MS = 15000

export default function useBackendHealth() {
  const [state, setState] = useState({ status: 'checking', database: null })

  useEffect(() => {
    const controller = new AbortController()

    async function check() {
      try {
        const health = await getHealth({ signal: controller.signal })
        setState({ status: 'online', database: health.database })
      } catch (error) {
        if (error.name !== 'AbortError') {
          setState({ status: 'offline', database: null })
        }
      }
    }

    check()
    const timer = setInterval(check, POLL_INTERVAL_MS)

    return () => {
      controller.abort()
      clearInterval(timer)
    }
  }, [])

  return state
}
