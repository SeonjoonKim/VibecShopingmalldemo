import { Link, useLocation } from 'react-router-dom'

const MENU_ITEMS = [
  { id: 'dashboard', label: '대시보드', path: '/admin', icon: 'dashboard' },
  { id: 'products', label: '상품 관리', path: '/admin/products', icon: 'products' },
  { id: 'product-create', label: '상품 등록', path: '/admin/products/new', icon: 'product-create' },
  { id: 'orders', label: '주문 관리', path: '/admin/orders', icon: 'orders' },
]

function MenuIcon({ type }) {
  if (type === 'dashboard') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    )
  }

  if (type === 'products') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
        <path d="M3.3 7.7L12 12.5l8.7-4.8" />
        <path d="M12 22.4V12.5" />
      </svg>
    )
  }

  if (type === 'product-create') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M2 3h2l2.5 12.5a2 2 0 002 2h9.5a2 2 0 002-2L22 6H6" />
    </svg>
  )
}

function AdminSidebar() {
  const location = useLocation()

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-top">
        <Link to="/admin" className="admin-brand">
          <span className="admin-brand-icon">T</span>
          <span className="admin-brand-text">Admin</span>
        </Link>

        <nav className="admin-nav">
          {MENU_ITEMS.map((item) => {
            const isActive = location.pathname === item.path

            return (
              <Link
                key={item.id}
                to={item.path}
                className={`admin-nav-item${isActive ? ' active' : ''}`}
              >
                <MenuIcon type={item.icon} />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>

      <Link to="/" className="admin-back-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M19 12H5" />
          <path d="M12 19l-7-7 7-7" />
        </svg>
        쇼핑몰로 돌아가기
      </Link>
    </aside>
  )
}

export default AdminSidebar
