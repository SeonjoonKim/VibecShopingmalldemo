import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCartByUserId, getCartItemCount } from '../../api/cartApi'
import { CartIcon, SearchIcon, UserIcon } from './StoreIcons'

function StoreHeader({ user, isAdmin, searchQuery, onSearchChange, onLogout, cartCount }) {
  const [badgeCount, setBadgeCount] = useState(cartCount ?? 0)

  useEffect(() => {
    if (typeof cartCount === 'number') {
      setBadgeCount(cartCount)
      return
    }

    if (!user?._id) {
      setBadgeCount(0)
      return
    }

    let cancelled = false

    const loadCartCount = async () => {
      try {
        const data = await getCartByUserId(user._id)
        if (!cancelled) {
          setBadgeCount(getCartItemCount(data.cart))
        }
      } catch {
        if (!cancelled) {
          setBadgeCount(0)
        }
      }
    }

    loadCartCount()

    return () => {
      cancelled = true
    }
  }, [user?._id, cartCount])

  return (
    <header className="store-header">
      <div className="store-header-inner">
        <Link to="/" className="store-logo">
          <span className="store-logo-icon">T</span>
          <span className="store-logo-text">TechShop</span>
        </Link>

        <div className="store-search">
          <SearchIcon className="store-search-icon" />
          <input
            type="search"
            placeholder="상품을 검색하세요"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>

        <nav className="store-nav">
          {!user && (
            <Link to="/login" className="store-nav-button store-nav-login">
              로그인
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" className="store-nav-button store-nav-admin">
              어드민
            </Link>
          )}
          {user && (
            <>
              <span className="store-nav-user">{user.name}님</span>
              <button type="button" className="store-nav-link store-nav-logout" onClick={onLogout}>
                로그아웃
              </button>
            </>
          )}
          <Link to={user ? '/orders' : '/login'} className="store-nav-link">
            <UserIcon />
            <span className="nav-label">내 주문</span>
          </Link>
          <Link to="/cart" className="store-nav-link store-cart">
            <CartIcon />
            <span className="nav-label">장바구니</span>
            {badgeCount > 0 && <span className="cart-badge">{badgeCount}</span>}
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default StoreHeader
