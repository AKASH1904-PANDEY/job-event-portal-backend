import { useEffect, useState } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'

export default function AdminPage() {
  const [tab, setTab]       = useState('events')
  const [events, setEvents] = useState([])
  const [jobs, setJobs]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        if (tab === 'events') {
          const { data } = await api.get('/events/all?status=pending')
          setEvents(data.events)
        } else {
          const { data } = await api.get('/jobs?limit=50')
          setJobs(data.jobs)
        }
      } catch { }
      finally { setLoading(false) }
    }
    load()
  }, [tab])

  const approveEvent = async (id, status) => {
    try {
      await api.patch(`/events/${id}/approve`, { status })
      toast.success(`Event ${status}`)
      setEvents(prev => prev.filter(e => e._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed')
    }
  }

  const deleteJob = async (id) => {
    if (!confirm('Delete this job?')) return
    try {
      await api.delete(`/jobs/${id}`)
      toast.success('Job deleted')
      setJobs(prev => prev.filter(j => j._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  const tabClass = (t) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-brand-600 text-white' : 'text-ink-500 hover:bg-ink-100'}`

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <h1 className="page-title">Admin Panel</h1>
        <p className="text-ink-400 mt-1">Manage events and job listings</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button className={tabClass('events')} onClick={() => setTab('events')}>Pending Events</button>
        <button className={tabClass('jobs')} onClick={() => setTab('jobs')}>All Jobs</button>
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="card p-5 animate-pulse h-20" />)}</div>
      ) : tab === 'events' ? (
        <>
          {events.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-2xl mb-2">✅</p>
              <p className="font-semibold text-ink-700">No pending events</p>
              <p className="text-sm text-ink-400 mt-1">All events have been reviewed</p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map(event => (
                <div key={event._id} className="card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-ink-900">{event.title}</p>
                    <div className="text-xs text-ink-400 mt-1 flex flex-wrap gap-3">
                      <span>📍 {event.location}</span>
                      <span>🗓️ {new Date(event.date).toLocaleDateString()}</span>
                      <span>👤 {event.organizer?.name}</span>
                      <span>🎟️ Capacity: {event.capacity}</span>
                    </div>
                    <p className="text-sm text-ink-500 mt-2 line-clamp-2">{event.description}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => approveEvent(event._id, 'approved')} className="btn-primary text-xs px-4 py-2">Approve</button>
                    <button onClick={() => approveEvent(event._id, 'rejected')} className="btn-danger text-xs px-4 py-2">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          {jobs.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-2xl mb-2">📋</p>
              <p className="font-semibold text-ink-700">No jobs posted yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.map(job => (
                <div key={job._id} className="card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 font-bold font-display shrink-0">
                    {job.company.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-ink-900">{job.title}</p>
                    <div className="text-xs text-ink-400 mt-1 flex flex-wrap gap-3">
                      <span>{job.company}</span>
                      <span>📍 {job.location}</span>
                      <span>👤 {job.postedBy?.name}</span>
                      <span>📝 {job.applicationsCount} applicants</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`badge capitalize ${job.isActive ? 'bg-green-50 text-green-700' : 'bg-ink-100 text-ink-500'}`}>
                      {job.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <button onClick={() => deleteJob(job._id)} className="btn-danger text-xs px-3 py-1.5">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
