import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import JobsPage from './pages/JobsPage'
import JobDetailPage from './pages/JobDetailPage'
import MyApplicationsPage from './pages/MyApplicationsPage'
import EventsPage from './pages/EventsPage'
import EventDetailPage from './pages/EventDetailPage'
import MyRegistrationsPage from './pages/MyRegistrationsPage'
import AdminPage from './pages/AdminPage'
import PostJobPage from './pages/PostJobPage'
import CreateEventPage from './pages/CreateEventPage'

function PrivateRoute({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/jobs" replace />} />

        <Route path="jobs"       element={<JobsPage />} />
        <Route path="jobs/:id"   element={<JobDetailPage />} />
        <Route path="events"     element={<EventsPage />} />
        <Route path="events/:id" element={<EventDetailPage />} />

        <Route path="dashboard" element={
          <PrivateRoute><DashboardPage /></PrivateRoute>
        } />
        <Route path="my-applications" element={
          <PrivateRoute roles={['user']}><MyApplicationsPage /></PrivateRoute>
        } />
        <Route path="my-registrations" element={
          <PrivateRoute><MyRegistrationsPage /></PrivateRoute>
        } />
        <Route path="post-job" element={
          <PrivateRoute roles={['employer', 'admin']}><PostJobPage /></PrivateRoute>
        } />
        <Route path="create-event" element={
          <PrivateRoute><CreateEventPage /></PrivateRoute>
        } />
        <Route path="admin" element={
          <PrivateRoute roles={['admin']}><AdminPage /></PrivateRoute>
        } />
      </Route>
    </Routes>
  )
}
