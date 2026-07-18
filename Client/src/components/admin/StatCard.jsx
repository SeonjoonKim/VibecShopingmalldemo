function StatIcon({ type }) {
  if (type === 'box') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
        <path d="M3.3 7.7L12 12.5l8.7-4.8" />
      </svg>
    )
  }

  if (type === 'cart') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="9" cy="20" r="1.5" />
        <circle cx="18" cy="20" r="1.5" />
        <path d="M2 3h2l2.5 12.5a2 2 0 002 2h9.5a2 2 0 002-2L22 6H6" />
      </svg>
    )
  }

  if (type === 'sales') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 2v20" />
        <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  )
}

function TrendSparkline({ type }) {
  if (type === 'urgent') {
    return (
      <svg className="stat-sparkline urgent" viewBox="0 0 48 20" fill="none" aria-hidden="true">
        <path d="M2 14 L10 8 L18 12 L26 4 L34 10 L42 6" stroke="currentColor" strokeWidth="2" />
      </svg>
    )
  }

  return (
    <svg className="stat-sparkline positive" viewBox="0 0 48 20" fill="none" aria-hidden="true">
      <path d="M2 16 L10 12 L18 14 L26 8 L34 10 L42 4" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

function StatCard({ label, value, trend, trendType, icon }) {
  return (
    <article className="admin-stat-card">
      <div className="admin-stat-top">
        <span className={`admin-stat-icon admin-stat-icon-${icon}`}>
          <StatIcon type={icon} />
        </span>
        <div className={`admin-stat-trend ${trendType}`}>
          <TrendSparkline type={trendType} />
          <span>{trend}</span>
        </div>
      </div>
      <p className="admin-stat-label">{label}</p>
      <p className="admin-stat-value">{value}</p>
    </article>
  )
}

export default StatCard
