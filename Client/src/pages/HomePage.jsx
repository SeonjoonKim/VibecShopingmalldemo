import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getAllProducts } from '../api/productApi'
import ProductCard from '../components/home/ProductCard'
import StoreHeader from '../components/home/StoreHeader'
import { CATEGORIES, FEATURES } from '../data/homeData'
import { clearAuth, getUser } from '../utils/auth'
import '../App.css'

const mapApiProduct = (product) => ({
  id: product._id,
  brand: product.name.split(' ')[0],
  name: product.name,
  sku: product.sku,
  price: product.price,
  category: product.category,
  image: product.image,
  stock: 'plenty',
  sale: false,
})

function filterProducts(products, activeCategory, searchQuery) {
  const query = searchQuery.trim().toLowerCase()
  if (!query && activeCategory === '전체') {
    return products
  }

  return products.filter((product) => {
    const matchesCategory = activeCategory === '전체' || product.category === activeCategory
    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query)

    return matchesCategory && matchesSearch
  })
}

function HomePage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(() => location.state?.user ?? getUser())
  const [products, setProducts] = useState([])
  const [activeCategory, setActiveCategory] = useState('전체')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const isAdmin = user?.user_type === 'admin'

  const loadProducts = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      const data = await getAllProducts()
      setProducts((data.products || []).map(mapApiProduct))
    } catch (err) {
      setProducts([])
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const filteredProducts = useMemo(
    () => filterProducts(products, activeCategory, searchQuery),
    [products, activeCategory, searchQuery]
  )

  const handleLogout = useCallback(() => {
    clearAuth()
    setUser(null)
    navigate('/', { replace: true })
  }, [navigate])

  return (
    <div className="home-page">
      <StoreHeader
        user={user}
        isAdmin={isAdmin}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLogout={handleLogout}
      />

      <section className="store-hero">
        <div className="store-hero-inner">
          <h1>최신 IT 기기를 가장 합리적인 가격에</h1>
          <p>컴퓨터, 노트북, 주변기기까지 검증된 제품만 판매합니다.</p>
          <button type="button" className="hero-cta">
            상품 둘러보기
          </button>
        </div>
      </section>

      <section className="store-features">
        <div className="store-features-inner">
          {FEATURES.map(({ icon, title, description }) => (
            <div key={title} className="feature-item">
              <span className="feature-icon" aria-hidden="true">
                {icon}
              </span>
              <div>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <main className="store-main">
        <div className="category-tabs">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-tab${activeCategory === category ? ' active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {isLoading && <p className="no-products">상품을 불러오는 중...</p>}
        {error && <p className="no-products home-error">{error}</p>}

        {!isLoading && !error && (
          <>
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <p className="no-products">검색 결과가 없습니다.</p>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default HomePage
