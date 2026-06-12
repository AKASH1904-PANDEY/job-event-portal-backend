import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../utils/api'

const JOB_TYPES = ['full-time','part-time','contract','internship','remote']
const CATEGORIES = ['technology','marketing','design','sales','finance','hr','other']
const EXPERIENCE = ['fresher','1-2 years','2-5 years','5+ years']

const typeBadge = { 'full-time':'bg-green-50 text-green-700', 'part-time':'bg-yellow-50 text-yellow-700',
  contract:'bg-purple-50 text-purple-700', internship:'bg-blue-50 text-blue-700', remote:'bg-teal-50 text-teal-700' }

export default function JobsPage() {
  const [jobs, setJobs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [total, setTotal]       = useState(0)
  const [page, setPage]         = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchParams, setSearchParams] = useSearchParams()

  const [filters, setFilters] = useState({
    search:   searchParams.get('search')   || '',
    location: searchParams.get('location') || '',
    jobType:  searchParams.get('jobType')  || '',
    category: searchParams.get('category') || '',
    experience: searchParams.get('experience') || '',
  })

  const fetchJobs = useCallback(async (p = 1) => {
    setLoading(true)
    try {
      const params = { page: p, limit: 9, ...Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) }
      const { data } = await api.get('/jobs', { params })
      setJobs(data.jobs)
      setTotal(data.total)
      setPage(data.currentPage)
      setTotalPages(data.totalPages)
    } catch {
      setJobs([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { fetchJobs(1) }, [fetchJobs])

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val }))
  const clearFilters = () => setFilters({ search:'', location:'', jobType:'', category:'', experience:'' })

  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <h1 className="page-title">Job Listings</h1>
        <p className="text-ink-400 mt-1">{total} positions available</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar filters */}
        <aside className="w-full lg:w-64 shrink-0 space-y-4">
          <div className="card p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-ink-800 text-sm">Filters</h3>
              {hasFilters && <button onClick={clearFilters} className="text-xs text-brand-600 hover:underline">Clear all</button>}
            </div>

            <div>
              <label className="label">Search</label>
              <input value={filters.search} onChange={e => setFilter('search', e.target.value)}
                className="input" placeholder="Title, company..." />
            </div>
            <div>
              <label className="label">Location</label>
              <input value={filters.location} onChange={e => setFilter('location', e.target.value)}
                className="input" placeholder="City, state..." />
            </div>
            <div>
              <label className="label">Job Type</label>
              <select value={filters.jobType} onChange={e => setFilter('jobType', e.target.value)} className="input">
                <option value="">All types</option>
                {JOB_TYPES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select value={filters.category} onChange={e => setFilter('category', e.target.value)} className="input">
                <option value="">All categories</option>
                {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Experience</label>
              <select value={filters.experience} onChange={e => setFilter('experience', e.target.value)} className="input">
                <option value="">Any experience</option>
                {EXPERIENCE.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>
        </aside>

        {/* Job grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card p-5 animate-pulse space-y-3">
                  <div className="h-4 bg-ink-100 rounded w-3/4" />
                  <div className="h-3 bg-ink-100 rounded w-1/2" />
                  <div className="h-3 bg-ink-100 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-2xl mb-2">🔍</p>
              <p className="font-semibold text-ink-700">No jobs found</p>
              <p className="text-sm text-ink-400 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {jobs.map(job => (
                  <Link key={job._id} to={`/jobs/${job._id}`}
                    className="card p-5 hover:border-brand-300 hover:shadow-md transition-all duration-150 group flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 font-bold font-display shrink-0">
                        {job.company.charAt(0)}
                      </div>
                      <span className={`badge capitalize ${typeBadge[job.jobType] || 'bg-ink-100 text-ink-600'}`}>{job.jobType}</span>
                    </div>
                    <h3 className="font-semibold text-ink-900 group-hover:text-brand-700 transition-colors leading-snug">{job.title}</h3>
                    <p className="text-sm text-ink-500 mt-0.5">{job.company}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-400">
                      <span>📍 {job.location}</span>
                      <span>💼 {job.experience}</span>
                    </div>
                    {job.salary?.min && (
                      <p className="text-xs text-green-600 font-medium mt-2">
                        ₹{(job.salary.min/100000).toFixed(1)}L – ₹{(job.salary.max/100000).toFixed(1)}L
                      </p>
                    )}
                    <div className="mt-auto pt-3 flex items-center justify-between text-xs text-ink-300">
                      <span>{job.applicationsCount} applicants</span>
                      <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <button disabled={page === 1} onClick={() => fetchJobs(page - 1)} className="btn-secondary px-4 py-2 disabled:opacity-40">← Prev</button>
                  <span className="flex items-center text-sm text-ink-500 px-3">Page {page} of {totalPages}</span>
                  <button disabled={page === totalPages} onClick={() => fetchJobs(page + 1)} className="btn-secondary px-4 py-2 disabled:opacity-40">Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
