import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  getCartByUserId,
  getCartItemCount,
  removeCartItem,
  updateCartItem,
} from '../api/cartApi'
import StoreHeader from '../components/home/StoreHeader'
import { clearAuth, getUser } from '../utils/auth'
import '../App.css'

const formatPrice = (price) => `${Number(price).toLocaleString('ko-KR')}원`

function CartPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getUser())
  const [cart, setCart] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const isAdmin = user?.user_type === 'admin'
  const cartCount = getCartItemCount(cart)

  const totalPrice = useMemo(() => {
    if (!cart?.items?.length) {
      return 0
    }

    return cart.items.reduce((sum, item) => {
      const price = item.product?.price || 0
      return sum + price * item.quantity
    }, 0)
  }, [cart])

  const loadCart = useCallback(async () => {
    if (!user?._id) {
      setIsLoading(false)
      setCart(null)
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const data = await getCartByUserId(user._id)
      setCart(data.cart)
    } catch (err) {
      setCart(null)
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }, [user?._id])

  useEffect(() => {
    loadCart()
  }, [loadCart])

  const handleLogout = useCallback(() => {
    clearAuth()
    setUser(null)
    navigate('/', { replace: true })
  }, [navigate])

  const handleQuantityChange = async (productId, quantity) => {
    if (!user?._id) {
      return
    }

    try {
      const data = await updateCartItem(user._id, productId, quantity)
      setCart(data.cart)
      setMessage(data.message)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleRemoveItem = async (productId) => {
    if (!user?._id) {
      return
    }

    try {
      const data = await removeCartItem(user._id, productId)
      setCart(data.cart)
      setMessage(data.message)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="home-page cart-page">
      <StoreHeader
        user={user}
        isAdmin={isAdmin}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLogout={handleLogout}
        cartCount={cartCount}
      />

      <main className="cart-main">
        <h1 className="cart-title">장바구니</h1>

        {!user && (
          <div className="cart-empty-card">
            <p>장바구니를 이용하려면 로그인이 필요합니다.</p>
            <Link to="/login" className="admin-primary-button">
              로그인하기
            </Link>
          </div>
        )}

        {user && isLoading && <p className="no-products">장바구니를 불러오는 중...</p>}
        {user && error && <p className="no-products home-error">{error}</p>}
        {user && message && <p className="cart-message">{message}</p>}

        {user && !isLoading && !error && (
          <>
            {!cart?.items?.length ? (
              <div className="cart-empty-card">
                <p>장바구니가 비어 있습니다.</p>
                <Link to="/" className="admin-primary-button">
                  쇼핑 계속하기
                </Link>
              </div>
            ) : (
              <section className="cart-content">
                <div className="cart-list">
                  {cart.items.map((item) => {
                    const product = item.product
                    if (!product) {
                      return null
                    }

                    return (
                      <article key={product._id} className="cart-item">
                        <Link to={`/products/${product._id}`} className="cart-item-image">
                          <img src={product.image} alt={product.name} />
                        </Link>
                        <div className="cart-item-info">
                          <p className="cart-item-category">{product.category}</p>
                          <Link to={`/products/${product._id}`} className="cart-item-name">
                            {product.name}
                          </Link>
                          <p className="cart-item-sku">{product.sku}</p>
                          <p className="cart-item-price">{formatPrice(product.price)}</p>
                        </div>
                        <div className="cart-item-controls">
                          <div className="quantity-box">
                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityChange(product._id, Math.max(1, item.quantity - 1))
                              }
                              aria-label="수량 감소"
                            >
                              −
                            </button>
                            <input type="number" value={item.quantity} readOnly />
                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityChange(product._id, Math.min(15, item.quantity + 1))
                              }
                              aria-label="수량 증가"
                            >
                              +
                            </button>
                          </div>
                          <p className="cart-item-subtotal">
                            {formatPrice(product.price * item.quantity)}
                          </p>
                          <button
                            type="button"
                            className="cart-remove-button"
                            onClick={() => handleRemoveItem(product._id)}
                          >
                            삭제
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>

                <aside className="cart-summary">
                  <h2>주문 요약</h2>
                  <div className="cart-summary-row">
                    <span>상품 수</span>
                    <strong>{cartCount}개</strong>
                  </div>
                  <div className="cart-summary-row total">
                    <span>총 상품금액</span>
                    <strong>{formatPrice(totalPrice)}</strong>
                  </div>
                  <button
                    type="button"
                    className="buy-button cart-checkout-button"
                    onClick={() => navigate('/checkout')}
                  >
                    주문하기
                  </button>
                  <Link to="/" className="product-detail-back">
                    ← 쇼핑 계속하기
                  </Link>
                </aside>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default CartPage
