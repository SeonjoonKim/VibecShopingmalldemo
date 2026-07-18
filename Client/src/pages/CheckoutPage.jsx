import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getCartByUserId, getCartItemCount } from '../api/cartApi'
import { createOrder } from '../api/orderApi'
import StoreHeader from '../components/home/StoreHeader'
import { clearAuth, getUser } from '../utils/auth'
import { loadPortOneSDK } from '../utils/portone'
import '../App.css'

const formatPrice = (price) => `${Number(price).toLocaleString('ko-KR')}원`

const PORTONE_STORE_ID =
  import.meta.env.VITE_PORTONE_STORE_ID || 'store-a22b8ee0-5f23-4343-aeaa-0717b3aa52b6'

const PORTONE_CHANNEL_KEYS = {
  신용카드: import.meta.env.VITE_PORTONE_CHANNEL_KEY_CARD || import.meta.env.VITE_PORTONE_CHANNEL_KEY || '',
  계좌이체:
    import.meta.env.VITE_PORTONE_CHANNEL_KEY_TRANS ||
    import.meta.env.VITE_PORTONE_CHANNEL_KEY_CARD ||
    import.meta.env.VITE_PORTONE_CHANNEL_KEY ||
    '',
  카카오페이:
    import.meta.env.VITE_PORTONE_CHANNEL_KEY_KAKAOPAY || import.meta.env.VITE_PORTONE_CHANNEL_KEY || '',
  네이버페이:
    import.meta.env.VITE_PORTONE_CHANNEL_KEY_NAVERPAY || import.meta.env.VITE_PORTONE_CHANNEL_KEY || '',
}

const PAYMENT_METHODS = ['신용카드', '계좌이체', '카카오페이', '네이버페이']

const PAYMENT_METHOD_OPTIONS = {
  신용카드: { payMethod: 'CARD' },
  계좌이체: { payMethod: 'TRANSFER' },
  카카오페이: { payMethod: 'EASY_PAY', easyPay: { easyPayProvider: 'KAKAOPAY' } },
  네이버페이: { payMethod: 'EASY_PAY', easyPay: { easyPayProvider: 'NAVERPAY' } },
}

const getOrderName = (items) => {
  const firstName = items[0]?.product?.name || '상품'
  if (items.length === 1) {
    return firstName
  }
  return `${firstName} 외 ${items.length - 1}건`
}

const getPaymentRequestOption = (paymentMethod) => {
  const channelKey = PORTONE_CHANNEL_KEYS[paymentMethod]?.trim()
  const paymentOption = PAYMENT_METHOD_OPTIONS[paymentMethod]

  if (!channelKey) {
    throw new Error(
      '포트원 채널키가 없습니다. 콘솔(결제연동 > 채널관리)의 채널키를 .env의 VITE_PORTONE_CHANNEL_KEY에 넣고 개발 서버를 재시작해주세요.'
    )
  }

  return {
    channelKey,
    ...paymentOption,
  }
}

function CheckoutPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => getUser())
  const [cart, setCart] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    recipientName: '',
    recipientPhone: '',
    shippingAddress: '',
    paymentMethod: '신용카드',
  })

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

  useEffect(() => {
    loadPortOneSDK().catch(() => {
      // 결제 버튼 클릭 시 다시 로드를 시도합니다.
    })
  }, [])

  useEffect(() => {
    if (!user?._id) {
      setIsLoading(false)
      return
    }

    setForm({
      recipientName: user.name || '',
      recipientPhone: '',
      shippingAddress: user.address || '',
      paymentMethod: '신용카드',
    })

    const loadCart = async () => {
      setIsLoading(true)
      setError('')

      try {
        const data = await getCartByUserId(user._id)
        setCart(data.cart)

        if (!data.cart?.items?.length) {
          navigate('/cart', { replace: true })
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadCart()
  }, [user, navigate])

  const handleLogout = useCallback(() => {
    clearAuth()
    setUser(null)
    navigate('/', { replace: true })
  }, [navigate])

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setError('')
  }

  const completeOrder = async () => {
    const data = await createOrder({
      user: user._id,
      recipientName: form.recipientName.trim(),
      shippingAddress: form.shippingAddress.trim(),
      paymentMethod: form.paymentMethod,
      ...(form.recipientPhone.trim() && { recipientPhone: form.recipientPhone.trim() }),
    })

    navigate('/checkout/complete', {
      replace: true,
      state: { order: data.order },
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!user?._id) {
      navigate('/login')
      return
    }

    if (!form.recipientName.trim() || !form.shippingAddress.trim()) {
      setError('수령인 이름과 배송지는 필수입니다.')
      return
    }

    if (!PAYMENT_METHODS.includes(form.paymentMethod)) {
      setError('결제 방법을 선택해주세요.')
      return
    }

    let paymentOption
    try {
      paymentOption = getPaymentRequestOption(form.paymentMethod)
    } catch (err) {
      setError(err.message)
      return
    }

    const paymentId = `payment_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`

    setIsSubmitting(true)
    setError('')

    try {
      const PortOne = await loadPortOneSDK()

      const response = await PortOne.requestPayment({
        storeId: PORTONE_STORE_ID,
        ...paymentOption,
        paymentId,
        orderName: getOrderName(cart.items),
        totalAmount: totalPrice,
        currency: 'CURRENCY_KRW',
        customer: {
          fullName: form.recipientName.trim(),
          phoneNumber: form.recipientPhone.trim() || '010-0000-0000',
          email: user.email || undefined,
          address: {
            addressLine1: form.shippingAddress.trim(),
            addressLine2: '상세주소 없음',
          },
        },
      })

      if (response?.code != null) {
        setError(response.message || '결제에 실패했습니다.')
        return
      }

      await completeOrder()
    } catch (err) {
      setError(err.message || '결제 모듈을 불러오지 못했습니다. 페이지를 새로고침 후 다시 시도해주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!user) {
    return (
      <div className="home-page cart-page">
        <StoreHeader
          user={null}
          isAdmin={false}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onLogout={handleLogout}
        />
        <main className="cart-main">
          <div className="cart-empty-card">
            <p>결제를 진행하려면 로그인이 필요합니다.</p>
            <Link to="/login" className="admin-primary-button">
              로그인하기
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="home-page checkout-page">
      <StoreHeader
        user={user}
        isAdmin={isAdmin}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLogout={handleLogout}
        cartCount={cartCount}
      />

      <main className="cart-main checkout-main">
        <h1 className="cart-title">결제하기</h1>

        {isLoading && <p className="no-products">결제 정보를 불러오는 중...</p>}
        {error && <p className="no-products home-error">{error}</p>}

        {!isLoading && cart?.items?.length > 0 && (
          <form className="checkout-layout" onSubmit={handleSubmit}>
            <section className="checkout-form-card">
              <h2>배송 정보</h2>

              <div className="admin-form-group">
                <label htmlFor="recipientName">수령인</label>
                <input
                  id="recipientName"
                  type="text"
                  value={form.recipientName}
                  onChange={updateField('recipientName')}
                  placeholder="받는 분 이름"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="recipientPhone">
                  연락처 <span className="admin-optional">(선택)</span>
                </label>
                <input
                  id="recipientPhone"
                  type="tel"
                  value={form.recipientPhone}
                  onChange={updateField('recipientPhone')}
                  placeholder="010-1234-5678"
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="shippingAddress">배송지</label>
                <textarea
                  id="shippingAddress"
                  rows="3"
                  value={form.shippingAddress}
                  onChange={updateField('shippingAddress')}
                  placeholder="배송받을 주소를 입력하세요"
                  required
                />
              </div>

              <h2 className="checkout-items-title">결제 방법</h2>
              <div className="checkout-payment-methods" role="radiogroup" aria-label="결제 방법">
                {PAYMENT_METHODS.map((method) => (
                  <label key={method} className="checkout-payment-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={form.paymentMethod === method}
                      onChange={updateField('paymentMethod')}
                    />
                    <span>{method}</span>
                  </label>
                ))}
              </div>

              <h2 className="checkout-items-title">주문 상품</h2>
              <ul className="checkout-item-list">
                {cart.items.map((item) => {
                  const product = item.product
                  if (!product) {
                    return null
                  }

                  return (
                    <li key={product._id} className="checkout-item">
                      <img src={product.image} alt={product.name} />
                      <div>
                        <p className="checkout-item-name">{product.name}</p>
                        <p className="checkout-item-meta">
                          {formatPrice(product.price)} · {item.quantity}개
                        </p>
                      </div>
                      <strong>{formatPrice(product.price * item.quantity)}</strong>
                    </li>
                  )
                })}
              </ul>
            </section>

            <aside className="cart-summary checkout-summary">
              <h2>결제 금액</h2>
              <div className="cart-summary-row">
                <span>상품 수</span>
                <strong>{cartCount}개</strong>
              </div>
              <div className="cart-summary-row total">
                <span>총 결제금액</span>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
              <button type="submit" className="buy-button cart-checkout-button" disabled={isSubmitting}>
                {isSubmitting ? '결제 중...' : '결제 완료'}
              </button>
              <Link to="/cart" className="product-detail-back">
                ← 장바구니로 돌아가기
              </Link>
            </aside>
          </form>
        )}
      </main>
    </div>
  )
}

export default CheckoutPage
