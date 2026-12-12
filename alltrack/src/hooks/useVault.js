import { useContext } from 'react'
import VaultContext from '../context/vaultContext.js'

export default function useVault() {
  const vault = useContext(VaultContext)
  if (!vault) throw new Error('useVault must be used inside <VaultProvider>')
  return vault
}
