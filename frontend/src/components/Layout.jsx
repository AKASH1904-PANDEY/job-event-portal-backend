import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

const navItem = ({ isActive }) =>
  `text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-500 hover:text-ink-800 hover:bg-ink-50'
  }`

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-ink-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/jobs" className="flex items-center gap-2 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm font-display">N</span>
            <span className="font-display font-bold text-ink-900 text-lg">NexPortal</span>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/jobs"   className={navItem}>Jobs</NavLink>
            <NavLink to="/events" className={navItem}>Events</NavLink>
            {user && (
              <>
                <NavLink to="/dashboard"        className={navItem}>Dashboard</NavLink>
                {user.role === 'user'     && <NavLink to="/my-applications"  className={navItem}>My Applications</NavLink>}
                <NavLink to="/my-registrations" className={navItem}>My Registrations</NavLink>
                {(user.role === 'employer' || user.role === 'admin') && <NavLink to="/post-job" className={navItem}>Post Job</NavLink>}
                <NavLink to="/create-event" className={navItem}>Create Event</NavLink>
                {user.role === 'admin' && <NavLink to="/admin" className={navItem}>Admin</NavLink>}
              </>
            )}
          </nav>

          {/* Auth buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm font-display">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-ink-700">{user.name.split(' ')[0]}</span>
                  <span className="badge bg-brand-50 text-brand-700 capitalize">{user.role}</span>
                </div>
                <button onClick={handleLogout} className="btn-secondary text-xs px-3 py-1.5">Logout</button>
              </div>
            ) : (
              <>
                <Link to="/login"    className="btn-secondary">Sign In</Link>
                <Link to="/register" className="btn-primary hidden sm:inline-flex">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-ink-100 mt-16 py-8 text-center text-xs text-ink-300 bg-white">
        © {new Date().getFullYear()} NexPortal · Job Portal & Event Management System
      </footer>
    </div>
  )
}
