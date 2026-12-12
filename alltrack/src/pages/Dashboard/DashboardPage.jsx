import { CalendarDays, CreditCard, KeyRound } from 'lucide-react'
import PageHeader from '../../components/PageHeader/PageHeader.jsx'
import StatCard from '../../components/StatCard/StatCard.jsx'
import FeatureCard from '../../components/FeatureCard/FeatureCard.jsx'
import styles from './DashboardPage.module.css'

const features = [
  {
    to: '/calendar',
    icon: CalendarDays,
    title: 'Calendar & to-do',
    description: 'Events, deadlines, and daily tasks in one place.',
  },
  {
    to: '/subscriptions',
    icon: CreditCard,
    title: 'Subscriptions & accounts',
    description: 'Recurring charges, renewals, and logins for everything else.',
  },
  {
    to: '/passwords',
    icon: KeyRound,
    title: 'Passwords',
    description: 'Encrypted vault for credentials and secure notes.',
  },
]

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Overview of everything you are tracking." />

      <div className={styles.stats}>
        <StatCard label="Tasks due today" />
        <StatCard label="Upcoming events" />
        <StatCard label="Subscriptions & accounts" />
        <StatCard label="Vault entries" />
      </div>

      <div className={styles.features}>
        {features.map((feature) => (
          <FeatureCard key={feature.to} {...feature} />
        ))}
      </div>
    </>
  )
}
