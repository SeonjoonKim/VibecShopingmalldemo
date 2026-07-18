import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOrders } from '../api/orderApi'
import AdminSidebar from '../components/admin/AdminSidebar'
import StatCard from '../components/admin/StatCard'
import { LOW_STOCK_ITEMS, STATS, STATUS_CLASS } from '../data/adminData'
import { useAdminAuth } from '../hooks/useAdminAuth'
import './AdminPage.css'

const formatPrice = (price) => `${Number(price).toLocaleString('ko-KR')}원`

const getProductLabel = (items = []) => {
  if (!items.length) {
    return '-'
  }

  const firstName = items[0]?.name || '상품'
  if (items.length === 1) {
    return firstName
  }

  return `${firstName} 외 ${items.length - 1}건`
}

function AdminDashboardPage() {
  const { isAdmin } = useAdminAuth()
  const [recentOrders, setRecentOrders] = useState([])
  const [isLoadingOrders, setIsLoadingOrders] = useState(true)
  const [ordersError, setOrdersError] = useState('')

  const loadRecentOrders = useCallback(async () => {
    setIsLoadingOrders(true)
    setOrdersError('')

    try {
      const data = await getOrders()
      setRecentOrders((data.orders || []).slice(0, 8))
    } catch (err) {
      setRecentOrders([])
      setOrdersError(err.message)
    } finally {
      setIsLoadingOrders(false)
    }
  }, [])

  useEffect(() => {
    if (isAdmin) {
      loadRecentOrders()
    }
  }, [isAdmin, loadRecentOrders])

  if (!isAdmin) {
    return null
  }

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-page-header">
          <h1 className="admin-title">대시보드</h1>
          <Link to="/admin/products/new" className="admin-primary-button">
            + 상품 등록
          </Link>
        </div>

        <section className="admin-stats-grid">
          {STATS.map((stat) => (
            <StatCard key={stat.id} {...stat} />
          ))}
        </section>

        <section className="admin-card admin-orders-card">
          <div className="admin-card-header">
            <h2>최근 주문</h2>
            <Link to="/admin/orders" className="admin-link-button">
              전체 보기
            </Link>
          </div>

          {isLoadingOrders && <p className="admin-empty-message">주문을 불러오는 중...</p>}
          {ordersError && <p className="admin-error-message">{ordersError}</p>}

          {!isLoadingOrders && !ordersError && recentOrders.length === 0 && (
            <p className="admin-empty-message">아직 주문이 없습니다.</p>
          )}

          {!isLoadingOrders && !ordersError && recentOrders.length > 0 && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>주문번호</th>
                    <th>고객명</th>
                    <th>상품명</th>
                    <th>상태</th>
                    <th>금액</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>{order.orderNumber}</td>
                      <td>
                        <div className="admin-order-customer">
                          <p>{order.recipientName || order.user?.name || '-'}</p>
                          {order.user?.email && (
                            <span className="admin-order-email">{order.user.email}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <p className="admin-order-product" title={getProductLabel(order.items)}>
                          {getProductLabel(order.items)}
                        </p>
                      </td>
                      <td>
                        <span className={`order-status ${STATUS_CLASS[order.status] || 'received'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{formatPrice(order.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-card admin-alert-card">
          <div className="admin-alert-header">
            <span className="admin-alert-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
              </svg>
            </span>
            <h2>재고 부족 알림</h2>
          </div>

          <div className="admin-alert-list">
            {LOW_STOCK_ITEMS.map((item) => (
              <div key={item.id} className="admin-alert-item">
                <div>
                  <p className="admin-alert-product">{item.name}</p>
                  <p className="admin-alert-category">{item.category}</p>
                </div>
                <div className="admin-alert-actions">
                  <span className="admin-alert-stock">재고 {item.stock}개</span>
                  <button type="button" className="admin-link-button">
                    수정하기
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default AdminDashboardPage
