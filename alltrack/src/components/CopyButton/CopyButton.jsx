import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import IconButton from '../IconButton/IconButton.jsx'

export default function CopyButton({ getText, label = 'Copy' }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    const text = typeof getText === 'function' ? await getText() : getText
    if (text == null) return
    await navigator.clipboard.writeText(text)
    setCopied(true)
  }

  return <IconButton icon={copied ? Check : Copy} label={copied ? 'Copied' : label} onClick={handleCopy} />
}
