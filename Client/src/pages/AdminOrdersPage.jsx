import { useCallback, useEffect, useMemo, useState } from 'react'
import { getOrders, updateOrderStatus } from '../api/orderApi'
import AdminSidebar from '../components/admin/AdminSidebar'
import { getMockOrders, isMockOrderId } from '../data/mockOrders'
import { useAdminAuth } from '../hooks/useAdminAuth'
import './AdminPage.css'

const ORDER_STATUSES = ['주문접수', '상품준비중', '배송중', '배송완료', '주문취소']
const ALL_STATUS = '전체'

const STATUS_CLASS = {
  주문접수: 'received',
  상품준비중: 'preparing',
  배송중: 'shipping',
  배송완료: 'delivered',
  주문취소: 'cancelled',
}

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

const getCustomerName = (order) => order.recipientName || order.user?.name || '-'

function AdminOrdersPage() {
  const { isAdmin } = useAdminAuth()
  const [allOrders, setAllOrders] = useState([])
  const [mockOrderOverrides, setMockOrderOverrides] = useState({})
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState(ALL_STATUS)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const statusTabs = useMemo(() => [ALL_STATUS, ...ORDER_STATUSES], [])

  const statusCounts = useMemo(() => {
    const counts = {
      [ALL_STATUS]: allOrders.length,
    }

    ORDER_STATUSES.forEach((status) => {
      counts[status] = allOrders.filter((order) => order.status === status).length
    })

    return counts
  }, [allOrders])

  const orders = useMemo(() => {
    if (statusFilter === ALL_STATUS) {
      return allOrders
    }

    return allOrders.filter((order) => order.status === statusFilter)
  }, [allOrders, statusFilter])

  const loadOrders = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      const data = await getOrders({
        ...(searchQuery.trim() && { search: searchQuery.trim() }),
      })

      const mockOrders = getMockOrders({
        search: searchQuery.trim(),
      }).map((order) => ({
        ...order,
        status: mockOrderOverrides[order._id] || order.status,
      }))

      setAllOrders([...(data.orders || []), ...mockOrders])
    } catch (err) {
      setAllOrders([])
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }, [searchQuery, mockOrderOverrides])

  useEffect(() => {
    if (!isAdmin) {
      return
    }

    const timer = window.setTimeout(() => {
      loadOrders()
    }, 250)

    return () => window.clearTimeout(timer)
  }, [isAdmin, loadOrders])

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId)
    setError('')
    setMessage('')

    try {
      if (isMockOrderId(orderId)) {
        setMockOrderOverrides((prev) => ({ ...prev, [orderId]: nextStatus }))
        setAllOrders((prev) =>
          prev.map((order) => (order._id === orderId ? { ...order, status: nextStatus } : order))
        )
        setMessage('가상 주문 상태가 변경되었습니다.')
        return
      }

      const data = await updateOrderStatus(orderId, nextStatus)
      setAllOrders((prev) =>
        prev.map((order) => (order._id === orderId ? data.order : order))
      )
      setMessage(data.message || '주문 상태가 변경되었습니다.')
    } catch (err) {
      setError(err.message)
      await loadOrders()
    } finally {
      setUpdatingId(null)
    }
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main admin-orders-page">
        <div className="admin-page-header">
          <h1 className="admin-title">주문 관리</h1>
        </div>

        <section className="admin-card admin-orders-card">
          <div className="admin-card-header">
            <h2>최근 주문</h2>
            <span className="admin-orders-count">전체 회원 · {orders.length}건</span>
          </div>

          <div className="admin-products-toolbar admin-orders-toolbar">
            <div className="admin-products-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                placeholder="주문번호, 고객명, 이메일로 검색"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>
          </div>

          <div className="admin-orders-status-tabs" role="tablist" aria-label="주문 상태">
            {statusTabs.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                className={`admin-orders-status-tab${statusFilter === status ? ' is-active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                <span>{status}</span>
                <span className="admin-orders-status-count">{statusCounts[status] ?? 0}</span>
              </button>
            ))}
          </div>

          {isLoading && <p className="admin-empty-message">주문을 불러오는 중...</p>}

          {error && (
            <div className="admin-products-error">
              <p className="admin-error-message">{error}</p>
              <button type="button" className="admin-secondary-button" onClick={loadOrders}>
                다시 시도
              </button>
            </div>
          )}

          {message && !error && <p className="admin-success-message">{message}</p>}

          {!isLoading && !error && orders.length === 0 && (
            <p className="admin-empty-message">조건에 맞는 주문이 없습니다.</p>
          )}

          {!isLoading && !error && orders.length > 0 && (
            <div className="admin-table-wrap">
              <table className="admin-table admin-orders-table">
                <thead>
                  <tr>
                    <th>주문번호</th>
                    <th>고객명</th>
                    <th>상품명</th>
                    <th>상태</th>
                    <th>결제금액</th>
                    <th>상태 변경</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td className="admin-order-number">{order.orderNumber}</td>
                      <td>
                        <div className="admin-order-customer">
                          <p>{getCustomerName(order)}</p>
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
                      <td className="admin-order-amount">{formatPrice(order.totalAmount)}</td>
                      <td>
                        <select
                          className="admin-order-status-select"
                          value={order.status}
                          disabled={updatingId === order._id}
                          onChange={(event) => handleStatusChange(order._id, event.target.value)}
                          aria-label={`${order.orderNumber} 상태 변경`}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default AdminOrdersPage
