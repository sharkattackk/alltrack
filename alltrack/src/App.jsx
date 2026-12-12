import { Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout/AppLayout.jsx'
import DashboardPage from './pages/Dashboard/DashboardPage.jsx'
import CalendarPage from './pages/Calendar/CalendarPage.jsx'
import SubscriptionsPage from './pages/Subscriptions/SubscriptionsPage.jsx'
import PasswordsPage from './pages/Passwords/PasswordsPage.jsx'
import NotFoundPage from './pages/NotFound/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="subscriptions" element={<SubscriptionsPage />} />
        <Route path="passwords" element={<PasswordsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
