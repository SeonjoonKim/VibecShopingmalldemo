import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { addToCart, getCartByUserId, getCartItemCount } from '../api/cartApi'
import { getProductById } from '../api/productApi'
import StoreHeader from '../components/home/StoreHeader'
import { clearAuth, getUser } from '../utils/auth'
import '../App.css'

const MAX_QUANTITY = 15

const formatPrice = (price) => `${Number(price).toLocaleString('ko-KR')}원`

const parseSpecs = (description) => {
  if (!description?.trim()) {
    return []
  }

  return description
    .split(/\n|•|-/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && line.length < 80)
    .slice(0, 6)
}

function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getUser())
  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [cartCount, setCartCount] = useState(0)
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const isAdmin = user?.user_type === 'admin'

  useEffect(() => {
    if (!user?._id) {
      setCartCount(0)
      return
    }

    let cancelled = false

    const loadCartCount = async () => {
      try {
        const data = await getCartByUserId(user._id)
        if (!cancelled) {
          setCartCount(getCartItemCount(data.cart))
        }
      } catch {
        if (!cancelled) {
          setCartCount(0)
        }
      }
    }

    loadCartCount()

    return () => {
      cancelled = true
    }
  }, [user?._id])

  useEffect(() => {
    const loadProduct = async () => {
      setIsLoading(true)
      setError('')

      try {
        const data = await getProductById(id)
        const item = data.product

        setProduct({
          id: item._id,
          brand: item.name.split(' ')[0],
          name: item.name,
          sku: item.sku,
          price: item.price,
          originalPrice: Math.round(item.price * 1.06),
          category: item.category,
          image: item.image,
          description: item.description || '',
          specs: parseSpecs(item.description),
          stock: 'plenty',
        })
        setQuantity(1)
      } catch (err) {
        setProduct(null)
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadProduct()
  }, [id])

  const discountRate = useMemo(() => {
    if (!product?.originalPrice || product.originalPrice <= product.price) {
      return 0
    }

    return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
  }, [product])

  const totalPrice = useMemo(() => {
    if (!product) {
      return 0
    }

    return product.price * quantity
  }, [product, quantity])

  const handleLogout = useCallback(() => {
    clearAuth()
    setUser(null)
    navigate('/', { replace: true })
  }, [navigate])

  const handleSearchChange = (value) => {
    setSearchQuery(value)
  }

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1))
  }

  const increaseQuantity = () => {
    setQuantity((prev) => Math.min(MAX_QUANTITY, prev + 1))
  }

  const handleAddToCart = async () => {
    if (!user?._id) {
      setActionMessage('장바구니를 이용하려면 로그인해주세요.')
      navigate('/login')
      return
    }

    if (!product) {
      return
    }

    setIsAddingToCart(true)
    setActionMessage('')

    try {
      const data = await addToCart({
        user: user._id,
        product: product.id,
        quantity,
      })

      setCartCount(getCartItemCount(data.cart))
      setActionMessage(`${quantity}개가 장바구니에 담겼습니다.`)
    } catch (err) {
      setActionMessage(err.message)
    } finally {
      setIsAddingToCart(false)
    }
  }

  const handleBuyNow = () => {
    setActionMessage('바로 구매 기능은 준비 중입니다.')
  }

  return (
    <div className="home-page product-detail-page">
      <StoreHeader
        user={user}
        isAdmin={isAdmin}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onLogout={handleLogout}
        cartCount={cartCount}
      />

      <main className="product-detail-main">
        {isLoading && <p className="no-products">상품 정보를 불러오는 중...</p>}
        {error && <p className="no-products home-error">{error}</p>}

        {!isLoading && !error && product && (
          <>
            <nav className="product-breadcrumb" aria-label="breadcrumb">
              <Link to="/">홈</Link>
              <span>/</span>
              <span>{product.category}</span>
              <span>/</span>
              <span className="breadcrumb-current">{product.name}</span>
            </nav>

            <section className="product-detail-layout">
              <div className="product-detail-image">
                <img src={product.image} alt={product.name} />
              </div>

              <div className="product-detail-info">
                <p className="product-detail-brand">{product.brand}</p>
                <h1 className="product-detail-title">{product.name}</h1>

                <div className="product-detail-price-row">
                  <span className="product-detail-price">{formatPrice(product.price)}</span>
                  {discountRate > 0 && (
                    <>
                      <span className="product-detail-original">
                        {formatPrice(product.originalPrice)}
                      </span>
                      <span className="product-detail-discount">{discountRate}% 할인</span>
                    </>
                  )}
                </div>

                {product.specs.length > 0 && (
                  <div className="product-detail-specs">
                    <h2>주요 사양</h2>
                    <ul>
                      {product.specs.map((spec) => (
                        <li key={spec}>
                          <span className="spec-check" aria-hidden="true">
                            ✓
                          </span>
                          {spec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {product.description && (
                  <p className="product-detail-description">
                    {product.description.length > 220
                      ? `${product.description.slice(0, 220)}...`
                      : product.description}
                  </p>
                )}

                <div className="product-detail-stock">재고 충분</div>

                <div className="product-detail-quantity">
                  <label htmlFor="quantity">수량</label>
                  <div className="quantity-controls">
                    <div className="quantity-box">
                      <button type="button" onClick={decreaseQuantity} aria-label="수량 감소">
                        −
                      </button>
                      <input
                        id="quantity"
                        type="number"
                        min="1"
                        max={MAX_QUANTITY}
                        value={quantity}
                        onChange={(event) => {
                          const next = Number(event.target.value)
                          if (Number.isNaN(next)) {
                            return
                          }
                          setQuantity(Math.min(MAX_QUANTITY, Math.max(1, next)))
                        }}
                      />
                      <button type="button" onClick={increaseQuantity} aria-label="수량 증가">
                        +
                      </button>
                    </div>
                    <span className="quantity-hint">(최대 {MAX_QUANTITY}개)</span>
                  </div>
                </div>

                <div className="product-detail-total">
                  <span>총 상품금액</span>
                  <strong>{formatPrice(totalPrice)}</strong>
                </div>

                {actionMessage && <p className="product-detail-action-message">{actionMessage}</p>}

                <div className="product-detail-actions">
                  <button
                    type="button"
                    className="cart-button"
                    onClick={handleAddToCart}
                    disabled={isAddingToCart}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="9" cy="20" r="1.5" />
                      <circle cx="18" cy="20" r="1.5" />
                      <path d="M2 3h2l2.5 12.5a2 2 0 002 2h9.5a2 2 0 002-2L22 6H6" />
                    </svg>
                    {isAddingToCart ? '담는 중...' : '장바구니'}
                  </button>
                  <button type="button" className="buy-button" onClick={handleBuyNow}>
                    바로 구매
                  </button>
                </div>

                <Link to="/" className="product-detail-back">
                  ← 목록으로 돌아가기
                </Link>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="store-footer">
        <div className="store-footer-inner">
          <Link to="/" className="store-logo">
            <span className="store-logo-icon">T</span>
            <span className="store-logo-text">TechShop</span>
          </Link>
          <p>© 2024 TechShop. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default ProductDetailPage
