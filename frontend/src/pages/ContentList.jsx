import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Pencil, Trash2, Plus } from 'lucide-react'
import client from '../api/client'

const STATUS_BADGE = {
  draft: 'badge-gray',
  assigned: 'badge-blue',
  in_progress: 'badge-yellow',
  submitted: 'badge-purple',
  approved: 'badge-green',
  rejected: 'badge-red',
}

export default function ContentList() {
  const [items, setItems] = useState([])
  const [kols, setKols] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ status: '', kol_id: '' })
  const navigate = useNavigate()

  const fetchContent = () => {
    setLoading(true)
    const params = {}
    if (filters.status) params.status = filters.status
    if (filters.kol_id) params.kol_id = filters.kol_id
    client.get('/content', { params })
      .then((res) => setItems(res.data))
      .catch(() => setError('Failed to load content briefs.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    client.get('/kols').then((res) => setKols(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    fetchContent()
  }, [filters])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this content brief?')) return
    try {
      await client.delete(`/content/${id}`)
      fetchContent()
    } catch {
      alert('Failed to delete.')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Content Briefs</h1>
        <Link to="/content/new" className="btn btn-primary">
          <Plus size={15} /> Add Content Brief
        </Link>
      </div>

      <div className="filter-bar">
        <select
          className="form-select"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In Progress</option>
          <option value="submitted">Submitted</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          className="form-select"
          value={filters.kol_id}
          onChange={(e) => setFilters({ ...filters, kol_id: e.target.value })}
        >
          <option value="">All KOLs</option>
          {kols.map((k) => (
            <option key={k.id} value={k.id}>{k.name}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="spinner-wrap"><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>KOL</th>
                  <th>Status</th>
                  <th>Budget</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: 32 }}>
                      No content briefs found
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.title}</td>
                      <td>{item.kol_name || item.kol?.name || '—'}</td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[item.status] || 'badge-gray'}`}>
                          {item.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{item.budget ? `$${item.budget}` : '—'}</td>
                      <td>{item.due_date ? new Date(item.due_date).toLocaleDateString() : '—'}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn btn-icon"
                            onClick={() => navigate(`/content/${item.id}/edit`)}
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            className="btn btn-icon danger"
                            onClick={() => handleDelete(item.id)}
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
