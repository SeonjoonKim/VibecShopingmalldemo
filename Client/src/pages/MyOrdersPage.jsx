import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getOrders } from '../api/orderApi'
import StoreHeader from '../components/home/StoreHeader'
import { getMockOrders } from '../data/mockOrders'
import { clearAuth, getUser } from '../utils/auth'
import '../App.css'

const ORDER_STATUSES = ['주문접수', '상품준비중', '배송중', '배송완료', '주문취소']
const ALL_STATUS = '전체'

const ORDER_STATUS_CLASS = {
  주문접수: 'received',
  상품준비중: 'preparing',
  배송중: 'shipping',
  배송완료: 'delivered',
  주문취소: 'cancelled',
}

const formatPrice = (price) => `${Number(price).toLocaleString('ko-KR')}원`

const formatDate = (value) => {
  if (!value) {
    return '-'
  }

  return new Date(value).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function MyOrdersPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getUser())
  const [searchQuery, setSearchQuery] = useState('')
  const [allOrders, setAllOrders] = useState([])
  const [selectedStatus, setSelectedStatus] = useState(ALL_STATUS)
  const [expandedOrderId, setExpandedOrderId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const isAdmin = user?.user_type === 'admin'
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
    if (selectedStatus === ALL_STATUS) {
      return allOrders
    }

    return allOrders.filter((order) => order.status === selectedStatus)
  }, [allOrders, selectedStatus])

  const loadOrders = useCallback(async () => {
    if (!user?._id) {
      setIsLoading(false)
      setAllOrders([])
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const data = await getOrders(isAdmin ? {} : { userId: user._id })
      const realOrders = data.orders || []
      const mockOrders = isAdmin ? getMockOrders() : []
      setAllOrders([...realOrders, ...mockOrders])
      setExpandedOrderId(null)
    } catch (err) {
      setAllOrders([])
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }, [user?._id, isAdmin])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const handleLogout = useCallback(() => {
    clearAuth()
    setUser(null)
    navigate('/', { replace: true })
  }, [navigate])

  const toggleDetail = (orderId) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId))
  }

  if (!user) {
    return (
      <div className="home-page orders-page">
        <StoreHeader
          user={null}
          isAdmin={false}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onLogout={handleLogout}
        />
        <main className="cart-main">
          <div className="orders-empty-card">
            <p className="orders-empty-title">로그인이 필요합니다</p>
            <p className="orders-empty-desc">내 주문을 확인하려면 먼저 로그인해 주세요.</p>
            <Link to="/login" className="buy-button">
              로그인하기
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="home-page orders-page">
      <StoreHeader
        user={user}
        isAdmin={isAdmin}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLogout={handleLogout}
      />

      <main className="cart-main orders-main">
        <header className="orders-header">
          <h1 className="cart-title">{isAdmin ? '전체 주문' : '내 주문'}</h1>
          <p className="orders-subtitle">
            {isAdmin
              ? '모든 회원의 주문을 상태별로 확인할 수 있습니다.'
              : '주문 상태를 선택해 내역을 확인하세요.'}
          </p>
        </header>

        <div className="orders-status-tabs" role="tablist" aria-label="주문 상태">
          {statusTabs.map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={selectedStatus === status}
              className={`orders-status-tab${selectedStatus === status ? ' is-active' : ''}`}
              onClick={() => setSelectedStatus(status)}
            >
              <span>{status}</span>
              <span className="orders-status-count">{statusCounts[status] ?? 0}</span>
            </button>
          ))}
        </div>

        {isLoading && <p className="no-products">주문 내역을 불러오는 중...</p>}
        {error && <p className="no-products home-error">{error}</p>}

        {!isLoading && !error && orders.length === 0 && (
          <div className="orders-empty-card">
            <p className="orders-empty-title">아직 주문 내역이 없어요</p>
            <p className="orders-empty-desc">
              {selectedStatus === ALL_STATUS
                ? '마음에 드는 상품을 담아 첫 주문을 시작해 보세요.'
                : `'${selectedStatus}' 상태의 주문이 없습니다. 다른 상태를 확인해 보세요.`}
            </p>
            <Link to="/" className="buy-button">
              쇼핑하러 가기
            </Link>
          </div>
        )}

        {!isLoading && !error && orders.length > 0 && (
          <section className="orders-list" aria-label="주문 내역">
            {orders.map((order) => {
              const isExpanded = expandedOrderId === order._id
              const orderItems = order.items || []

              return (
                <article key={order._id} className="orders-card">
                  <div className="orders-card-summary">
                    <div className="orders-card-meta">
                      <span
                        className={`orders-status-badge status-${ORDER_STATUS_CLASS[order.status] || 'received'}`}
                      >
                        {order.status}
                      </span>
                      <p className="orders-card-customer">
                        {order.recipientName || order.user?.name || '고객'}
                        {order.user?.email ? ` (${order.user.email})` : ''}
                      </p>
                      <p className="orders-card-number">{order.orderNumber}</p>
                      <p className="orders-card-date">{formatDate(order.createdAt)}</p>
                      <p className="orders-card-amount">{formatPrice(order.totalAmount)}</p>
                    </div>

                    <div className="orders-card-preview-list">
                      {orderItems.map((item) => (
                        <div
                          key={`${order._id}-${item.sku}-${item.product}`}
                          className="orders-card-preview"
                        >
                          {item.image && <img src={item.image} alt={item.name} />}
                          <div>
                            <p className="orders-card-product">{item.name}</p>
                            <p className="orders-card-item-meta">
                              {formatPrice(item.price)} · {item.quantity}개
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="orders-detail-toggle"
                      onClick={() => toggleDetail(order._id)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? '상세 정보 닫기' : '상세 정보'}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="orders-card-detail">
                      <h3>상세 정보</h3>

                      <dl className="orders-detail-grid">
                        <div>
                          <dt>주문 상태</dt>
                          <dd>{order.status}</dd>
                        </div>
                        <div>
                          <dt>결제 금액</dt>
                          <dd>{formatPrice(order.totalAmount)}</dd>
                        </div>
                        <div>
                          <dt>결제 방법</dt>
                          <dd>{order.paymentMethod || '-'}</dd>
                        </div>
                        <div>
                          <dt>수령인</dt>
                          <dd>{order.recipientName || '-'}</dd>
                        </div>
                        <div className="orders-detail-full">
                          <dt>배송지</dt>
                          <dd>{order.shippingAddress || '-'}</dd>
                        </div>
                        {order.recipientPhone && (
                          <div>
                            <dt>연락처</dt>
                            <dd>{order.recipientPhone}</dd>
                          </div>
                        )}
                      </dl>

                      <h4 className="orders-items-title">주문 상품</h4>
                      <ul className="orders-item-list">
                        {order.items?.map((item) => (
                          <li key={`${order._id}-${item.sku}-${item.product}`}>
                            <img src={item.image} alt={item.name} />
                            <div>
                              <p className="orders-item-name">{item.name}</p>
                              <p className="orders-item-meta">
                                {item.category} · {formatPrice(item.price)} · {item.quantity}개
                              </p>
                            </div>
                            <strong>{formatPrice(item.price * item.quantity)}</strong>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              )
            })}
          </section>
        )}
      </main>
    </div>
  )
}

export default MyOrdersPage
