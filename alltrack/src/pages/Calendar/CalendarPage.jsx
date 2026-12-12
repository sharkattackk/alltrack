import { CalendarDays, ListChecks, Plus } from 'lucide-react'
import PageHeader from '../../components/PageHeader/PageHeader.jsx'
import Card from '../../components/Card/Card.jsx'
import EmptyState from '../../components/EmptyState/EmptyState.jsx'
import Button from '../../components/Button/Button.jsx'
import styles from './CalendarPage.module.css'

export default function CalendarPage() {
  return (
    <>
      <PageHeader
        title="Calendar"
        description="Events and to-dos, side by side."
        actions={
          <>
            <Button variant="secondary" icon={Plus} disabled>
              New task
            </Button>
            <Button icon={Plus} disabled>
              New event
            </Button>
          </>
        }
      />

      <div className={styles.grid}>
        <Card title="Upcoming events" className={styles.events}>
          <EmptyState
            icon={CalendarDays}
            title="No events yet"
            description="A month and week view will live here once the calendar model is built."
          />
        </Card>

        <Card title="To-do">
          <EmptyState
            icon={ListChecks}
            title="Nothing to do"
            description="Tasks with due dates will show up on the calendar automatically."
          />
        </Card>
      </div>
    </>
  )
}
