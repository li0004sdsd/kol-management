import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, Pencil, Trash2, Plus } from 'lucide-react'
import client from '../api/client'

const PLATFORM_BADGE = {
  instagram: 'badge-pink',
  youtube: 'badge-red',
  tiktok: 'badge-gray',
  twitter: 'badge-blue',
  weibo: 'badge-orange',
  other: 'badge-gray',
}

const CATEGORY_BADGE = {
  fashion: 'badge-pink',
  beauty: 'badge-purple',
  tech: 'badge-blue',
  food: 'badge-orange',
  travel: 'badge-teal',
  fitness: 'badge-green',
  gaming: 'badge-indigo',
  lifestyle: 'badge-yellow',
  other: 'badge-gray',
}

export default function KOLList() {
  const [kols, setKols] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ platform: '', category: '', is_active: '' })
  const navigate = useNavigate()

  const fetchKols = () => {
    setLoading(true)
    const params = {}
    if (filters.platform) params.platform = filters.platform
    if (filters.category) params.category = filters.category
    if (filters.is_active !== '') params.is_active = filters.is_active
    client.get('/kols', { params })
      .then((res) => setKols(res.data))
      .catch(() => setError('Failed to load KOLs.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchKols()
  }, [filters])

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this KOL?')) return
    try {
      await client.delete(`/kols/${id}`)
      fetchKols()
    } catch {
      alert('Failed to delete KOL.')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">KOLs</h1>
        <Link to="/kols/new" className="btn btn-primary">
          <Plus size={15} /> Add KOL
        </Link>
      </div>

      <div className="filter-bar">
        <select
          className="form-select"
          value={filters.platform}
          onChange={(e) => setFilters({ ...filters, platform: e.target.value })}
        >
          <option value="">All Platforms</option>
          <option value="instagram">Instagram</option>
          <option value="youtube">YouTube</option>
          <option value="tiktok">TikTok</option>
          <option value="twitter">Twitter</option>
          <option value="weibo">Weibo</option>
          <option value="other">Other</option>
        </select>
        <select
          className="form-select"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">All Categories</option>
          <option value="fashion">Fashion</option>
          <option value="beauty">Beauty</option>
          <option value="tech">Tech</option>
          <option value="food">Food</option>
          <option value="travel">Travel</option>
          <option value="fitness">Fitness</option>
          <option value="gaming">Gaming</option>
          <option value="lifestyle">Lifestyle</option>
          <option value="other">Other</option>
        </select>
        <select
          className="form-select"
          value={filters.is_active}
          onChange={(e) => setFilters({ ...filters, is_active: e.target.value })}
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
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
                  <th>Name</th>
                  <th>Platform</th>
                  <th>Category</th>
                  <th>Followers</th>
                  <th>Engagement Rate</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {kols.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: '#64748b', padding: 32 }}>
                      No KOLs found
                    </td>
                  </tr>
                ) : (
                  kols.map((kol) => (
                    <tr key={kol.id}>
                      <td style={{ fontWeight: 600 }}>{kol.name}</td>
                      <td>
                        <span className={`badge ${PLATFORM_BADGE[kol.platform] || 'badge-gray'}`}>
                          {kol.platform}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${CATEGORY_BADGE[kol.category] || 'badge-gray'}`}>
                          {kol.category}
                        </span>
                      </td>
                      <td>{kol.followers?.toLocaleString()}</td>
                      <td>{kol.engagement_rate ? `${kol.engagement_rate}%` : '—'}</td>
                      <td>
                        <span className={`badge ${kol.is_active ? 'badge-green' : 'badge-gray'}`}>
                          {kol.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn btn-icon"
                            title="View"
                            onClick={() => navigate(`/kols/${kol.id}`)}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            className="btn btn-icon"
                            title="Edit"
                            onClick={() => navigate(`/kols/${kol.id}/edit`)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            className="btn btn-icon danger"
                            title="Delete"
                            onClick={() => handleDelete(kol.id)}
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
