import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    const res = await login(form.email, form.password)
    if (res.success) navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-ink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold text-xl font-display mx-auto mb-3">N</div>
          <h1 className="text-2xl font-bold text-ink-900 font-display">Welcome back</h1>
          <p className="text-sm text-ink-400 mt-1">Sign in to your NexPortal account</p>
        </div>

        <form onSubmit={submit} className="card p-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <input name="email" type="email" required value={form.email} onChange={handle}
              className="input" placeholder="you@example.com" />
          </div>
          <div>
            <label className="label">Password</label>
            <input name="password" type="password" required value={form.password} onChange={handle}
              className="input" placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-ink-400 mt-4">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-600 font-medium hover:underline">Create one</Link>
        </p>

        {/* Demo credentials */}
        <div className="mt-6 card p-4 bg-brand-50 border-brand-100">
          <p className="text-xs font-semibold text-brand-700 mb-2">Demo Credentials</p>
          <div className="space-y-1 text-xs text-brand-600 font-mono">
            <div>Admin: admin@demo.com / admin123</div>
            <div>User: user@demo.com / user123</div>
            <div>Employer: employer@demo.com / emp123</div>
          </div>
        </div>
      </div>
    </div>
  )
}
