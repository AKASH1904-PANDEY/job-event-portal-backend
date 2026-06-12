import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const [apps, regs] = await Promise.all([
          user.role === 'user' ? api.get('/applications/my') : Promise.resolve({ data: { count: 0 } }),
          api.get('/registrations/my'),
        ])
        setStats({
          applications: apps.data.count || 0,
          registrations: regs.data.count || 0,
        })
      } catch {}
    }
    load()
  }, [user])

  const roleColor = { user: 'bg-brand-50 text-brand-700', employer: 'bg-accent-50 text-accent-700', admin: 'bg-green-50 text-green-700' }

  const quickLinks = [
    { label: 'Browse Jobs',       to: '/jobs',              show: true },
    { label: 'Browse Events',     to: '/events',            show: true },
    { label: 'My Applications',   to: '/my-applications',   show: user.role === 'user' },
    { label: 'My Registrations',  to: '/my-registrations',  show: true },
    { label: 'Post a Job',        to: '/post-job',          show: ['employer','admin'].includes(user.role) },
    { label: 'Create an Event',   to: '/create-event',      show: true },
    { label: 'Admin Panel',       to: '/admin',             show: user.role === 'admin' },
  ].filter(l => l.show)

  return (
    <div className="animate-fade-up space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-ink-400 mt-1">Good to have you here, {user.name.split(' ')[0]}.</p>
        </div>
        <span className={`badge capitalize text-sm px-3 py-1 rounded-full font-medium ${roleColor[user.role]}`}>
          {user.role}
        </span>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {user.role === 'user' && (
            <div className="card p-5">
              <p className="text-xs text-ink-400 font-medium uppercase tracking-wide">Job Applications</p>
              <p className="text-3xl font-bold font-display text-ink-900 mt-1">{stats.applications}</p>
            </div>
          )}
          <div className="card p-5">
            <p className="text-xs text-ink-400 font-medium uppercase tracking-wide">Event Registrations</p>
            <p className="text-3xl font-bold font-display text-ink-900 mt-1">{stats.registrations}</p>
          </div>
        </div>
      )}

      {/* Profile card */}
      <div className="card p-6">
        <h2 className="section-title mb-4">Your Profile</h2>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-2xl font-display">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-ink-900 text-lg">{user.name}</p>
            <p className="text-sm text-ink-400">{user.email}</p>
            {user.phone && <p className="text-sm text-ink-400">{user.phone}</p>}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="section-title mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {quickLinks.map(l => (
            <Link key={l.to} to={l.to}
              className="card p-4 hover:border-brand-300 hover:shadow-md transition-all duration-150 group">
              <p className="text-sm font-medium text-ink-700 group-hover:text-brand-700 transition-colors">{l.label} →</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
