import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user', phone: '' })

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    const res = await register(form)
    if (res.success) navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-ink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold text-xl font-display mx-auto mb-3">N</div>
          <h1 className="text-2xl font-bold text-ink-900 font-display">Create account</h1>
          <p className="text-sm text-ink-400 mt-1">Join NexPortal today</p>
        </div>

        <form onSubmit={submit} className="card p-6 space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input name="name" required value={form.name} onChange={handle}
              className="input" placeholder="Akash Sharma" />
          </div>
          <div>
            <label className="label">Email</label>
            <input name="email" type="email" required value={form.email} onChange={handle}
              className="input" placeholder="you@example.com" />
          </div>
          <div>
            <label className="label">Phone (optional)</label>
            <input name="phone" value={form.phone} onChange={handle}
              className="input" placeholder="+91 98765 43210" />
          </div>
          <div>
            <label className="label">Password</label>
            <input name="password" type="password" required minLength={6} value={form.password} onChange={handle}
              className="input" placeholder="Min. 6 characters" />
          </div>
          <div>
            <label className="label">I am a</label>
            <select name="role" value={form.role} onChange={handle} className="input">
              <option value="user">Job Seeker / Event Attendee</option>
              <option value="employer">Employer</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-ink-400 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
