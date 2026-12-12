import { CalendarDays, CreditCard, KeyRound, LayoutDashboard } from 'lucide-react'

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/subscriptions', label: 'Subscriptions & Accounts', icon: CreditCard },
  { to: '/passwords', label: 'Passwords', icon: KeyRound },
]

export default navigation
