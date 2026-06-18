import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'
import client from '../api/client'

const PLATFORM_BADGE = {
  instagram: 'badge-pink',
  youtube: 'badge-red',
  tiktok: 'badge-gray',
  twitter: 'badge-blue',
  weibo: 'badge-orange',
  other: 'badge-gray',
}

const STATUS_BADGE = {
  draft: 'badge-gray',
  assigned: 'badge-blue',
  in_progress: 'badge-yellow',
  submitted: 'badge-purple',
  approved: 'badge-green',
  rejected: 'badge-red',
}

export default function KOLDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [kol, setKol] = useState(null)
  const [content, setContent] = useState([])
  const [performance, setPerformance] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      client.get(`/kols/${id}`),
      client.get('/content', { params: { kol_id: id } }),
      client.get('/performance', { params: { kol_id: id } }),
    ])
      .then(([kolRes, contentRes, perfRes]) => {
        setKol(kolRes.data)
        setContent(contentRes.data)
        setPerformance(perfRes.data)
      })
      .catch(() => setError('Failed to load KOL details.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>
  if (error) return <div className="alert alert-error">{error}</div>
  if (!kol) return null

  const totalViews = performance.reduce((s, p) => s + (p.views || 0), 0)
  const totalEngagements = performance.reduce(
    (s, p) => s + (p.likes || 0) + (p.comments || 0) + (p.shares || 0),
    0
  )
  const totalRevenue = performance.reduce((s, p) => s + (p.revenue_generated || 0), 0)

  const initials = kol.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">KOL Profile</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => navigate('/kols')}>
            <ArrowLeft size={14} /> Back
          </button>
          <Link to={`/kols/${id}/edit`} className="btn btn-primary">
            <Pencil size={14} /> Edit
          </Link>
        </div>
      </div>

      <div className="card section">
        <div className="kol-profile-header">
          <div className="kol-profile-avatar">{initials}</div>
          <div className="kol-profile-info">
            <h2>{kol.name}</h2>
            <div className="kol-meta">
              <span className={`badge ${PLATFORM_BADGE[kol.platform] || 'badge-gray'}`}>
                {kol.platform}
              </span>
              <span className="badge badge-gray">{kol.category}</span>
              <span className={`badge ${kol.is_active ? 'badge-green' : 'badge-gray'}`}>
                {kol.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        <div className="form-grid" style={{ marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>Followers</div>
            <div style={{ fontWeight: 600 }}>{kol.followers?.toLocaleString() || '—'}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>Engagement Rate</div>
            <div style={{ fontWeight: 600 }}>{kol.engagement_rate ? `${kol.engagement_rate}%` : '—'}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>Contact Email</div>
            <div style={{ fontWeight: 600 }}>{kol.contact_email || '—'}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>Contact Phone</div>
            <div style={{ fontWeight: 600 }}>{kol.contact_phone || '—'}</div>
          </div>
        </div>
        {kol.notes && (
          <div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Notes</div>
            <div style={{ fontSize: 13 }}>{kol.notes}</div>
          </div>
        )}
      </div>

      <div className="stat-cards-grid section">
        <div className="stat-card" style={{ borderLeftColor: '#3b82f6' }}>
          <div className="stat-title">Total Views</div>
          <div className="stat-value" style={{ color: '#3b82f6' }}>{totalViews.toLocaleString()}</div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: '#22c55e' }}>
          <div className="stat-title">Total Engagements</div>
          <div className="stat-value" style={{ color: '#22c55e' }}>{totalEngagements.toLocaleString()}</div>
        </div>
        <div className="stat-card" style={{ borderLeftColor: '#f59e0b' }}>
          <div className="stat-title">Total Revenue</div>
          <div className="stat-value" style={{ color: '#f59e0b' }}>${totalRevenue.toFixed(2)}</div>
        </div>
      </div>

      <div className="card section">
        <div className="kol-section-title">Content Briefs ({content.length})</div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Budget</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {content.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                    No content briefs assigned
                  </td>
                </tr>
              ) : (
                content.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[item.status] || 'badge-gray'}`}>
                        {item.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td>{item.budget ? `$${item.budget}` : '—'}</td>
                    <td>{item.due_date ? new Date(item.due_date).toLocaleDateString() : '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card section">
        <div className="kol-section-title">Performance Metrics ({performance.length})</div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Views</th>
                <th>Likes</th>
                <th>Comments</th>
                <th>Shares</th>
                <th>Conversions</th>
                <th>Revenue</th>
                <th>Recorded At</th>
              </tr>
            </thead>
            <tbody>
              {performance.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                    No performance metrics recorded
                  </td>
                </tr>
              ) : (
                performance.map((p) => (
                  <tr key={p.id}>
                    <td>{p.views?.toLocaleString() || 0}</td>
                    <td>{p.likes?.toLocaleString() || 0}</td>
                    <td>{p.comments?.toLocaleString() || 0}</td>
                    <td>{p.shares?.toLocaleString() || 0}</td>
                    <td>{p.conversions?.toLocaleString() || 0}</td>
                    <td>${parseFloat(p.revenue_generated || 0).toFixed(2)}</td>
                    <td>{p.recorded_at ? new Date(p.recorded_at).toLocaleDateString() : '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
