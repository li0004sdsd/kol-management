import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Pencil, Trash2, Plus } from 'lucide-react'
import client from '../api/client'

export default function PerformanceList() {
  const [items, setItems] = useState([])
  const [kols, setKols] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [kolFilter, setKolFilter] = useState('')
  const navigate = useNavigate()

  const fetchPerformance = () => {
    setLoading(true)
    const params = {}
    if (kolFilter) params.kol_id = kolFilter
    client.get('/performance', { params })
      .then((res) => setItems(res.data))
      .catch(() => setError('Failed to load performance metrics.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    client.get('/kols').then((res) => setKols(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    fetchPerformance()
  }, [kolFilter])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this performance record?')) return
    try {
      await client.delete(`/performance/${id}`)
      fetchPerformance()
    } catch {
      alert('Failed to delete.')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Performance Metrics</h1>
        <Link to="/performance/new" className="btn btn-primary">
          <Plus size={15} /> Add Metrics
        </Link>
      </div>

      <div className="filter-bar">
        <select
          className="form-select"
          value={kolFilter}
          onChange={(e) => setKolFilter(e.target.value)}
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
                  <th>KOL</th>
                  <th>Content</th>
                  <th>Views</th>
                  <th>Likes</th>
                  <th>Comments</th>
                  <th>Shares</th>
                  <th>Conversions</th>
                  <th>Revenue</th>
                  <th>Recorded At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', color: '#64748b', padding: 32 }}>
                      No performance metrics found
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.kol_name || item.kol?.name || '—'}</td>
                      <td>{item.content_title || item.content_brief?.title || '—'}</td>
                      <td>{item.views?.toLocaleString() || 0}</td>
                      <td>{item.likes?.toLocaleString() || 0}</td>
                      <td>{item.comments?.toLocaleString() || 0}</td>
                      <td>{item.shares?.toLocaleString() || 0}</td>
                      <td>{item.conversions?.toLocaleString() || 0}</td>
                      <td>${parseFloat(item.revenue_generated || 0).toFixed(2)}</td>
                      <td>
                        {item.recorded_at
                          ? new Date(item.recorded_at).toLocaleDateString()
                          : '—'}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn btn-icon"
                            onClick={() => navigate(`/performance/${item.id}/edit`)}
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
