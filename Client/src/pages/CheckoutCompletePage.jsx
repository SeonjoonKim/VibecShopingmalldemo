import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCallback, useEffect, useState } from 'react'
import StoreHeader from '../components/home/StoreHeader'
import { clearAuth, getUser } from '../utils/auth'
import '../App.css'

const formatPrice = (price) => `${Number(price).toLocaleString('ko-KR')}원`

function CheckoutCompletePage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getUser())
  const [searchQuery, setSearchQuery] = useState('')
  const order = location.state?.order

  const isAdmin = user?.user_type === 'admin'

  useEffect(() => {
    if (!order) {
      navigate('/cart', { replace: true })
    }
  }, [order, navigate])

  const handleLogout = useCallback(() => {
    clearAuth()
    setUser(null)
    navigate('/', { replace: true })
  }, [navigate])

  if (!order) {
    return null
  }

  return (
    <div className="home-page checkout-page">
      <StoreHeader
        user={user}
        isAdmin={isAdmin}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLogout={handleLogout}
        cartCount={0}
      />

      <main className="cart-main">
        <div className="checkout-complete-card">
          <p className="checkout-complete-badge">결제 완료</p>
          <h1>주문이 완료되었습니다</h1>
          <p className="checkout-complete-desc">
            주문번호 <strong>{order.orderNumber}</strong>
          </p>
          <p className="checkout-complete-amount">
            결제금액 {formatPrice(order.totalAmount)}
          </p>
          <div className="checkout-complete-actions">
            <Link to="/orders" className="buy-button">
              주문 목록
            </Link>
            <Link to="/" className="admin-secondary-button">
              쇼핑 계속하기
            </Link>
            <Link to="/cart" className="admin-secondary-button">
              장바구니 보기
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

export default CheckoutCompletePage
