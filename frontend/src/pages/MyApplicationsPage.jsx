import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'

const statusStyle = {
  pending:     'bg-yellow-50 text-yellow-700',
  reviewing:   'bg-blue-50 text-blue-700',
  shortlisted: 'bg-brand-50 text-brand-700',
  rejected:    'bg-red-50 text-red-700',
  hired:       'bg-green-50 text-green-700',
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading]           = useState(true)

  const load = async () => {
    try {
      const { data } = await api.get('/applications/my')
      setApplications(data.applications)
    } catch { setApplications([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const withdraw = async (id) => {
    if (!confirm('Withdraw this application?')) return
    try {
      await api.delete(`/applications/${id}`)
      toast.success('Application withdrawn')
      setApplications(prev => prev.filter(a => a._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw')
    }
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <h1 className="page-title">My Applications</h1>
        <p className="text-ink-400 mt-1">{applications.length} application{applications.length !== 1 ? 's' : ''}</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="card p-5 animate-pulse h-24" />)}
        </div>
      ) : applications.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-3xl mb-3">📄</p>
          <p className="font-semibold text-ink-700">No applications yet</p>
          <p className="text-sm text-ink-400 mt-1 mb-4">Start exploring jobs and apply!</p>
          <Link to="/jobs" className="btn-primary">Browse Jobs</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => (
            <div key={app._id} className="card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 font-bold font-display shrink-0">
                {app.job?.company?.charAt(0) || '?'}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/jobs/${app.job?._id}`} className="font-semibold text-ink-900 hover:text-brand-700 transition-colors">
                  {app.job?.title || 'Deleted Job'}
                </Link>
                <p className="text-sm text-ink-500">{app.job?.company} · {app.job?.location}</p>
                <p className="text-xs text-ink-300 mt-1">Applied {new Date(app.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`badge capitalize ${statusStyle[app.status]}`}>{app.status}</span>
                {app.status === 'pending' && (
                  <button onClick={() => withdraw(app._id)} className="btn-danger text-xs px-3 py-1.5">Withdraw</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
