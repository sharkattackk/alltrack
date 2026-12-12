import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import EmptyState from '../../components/EmptyState/EmptyState.jsx'
import Button from '../../components/Button/Button.jsx'

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      description="That route does not exist."
      action={
        <Link to="/">
          <Button variant="secondary">Back to dashboard</Button>
        </Link>
      }
    />
  )
}
