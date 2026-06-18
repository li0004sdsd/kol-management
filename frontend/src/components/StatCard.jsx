export default function StatCard({ title, value, subtitle, color = '#3b82f6' }) {
  return (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      <div className="stat-title">{title}</div>
      <div className="stat-value" style={{ color }}>{value}</div>
      {subtitle && <div className="stat-subtitle">{subtitle}</div>}
    </div>
  )
}
