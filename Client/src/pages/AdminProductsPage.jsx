import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getProductCategories, getProducts } from '../api/productApi'
import AdminSidebar from '../components/admin/AdminSidebar'
import { useAdminAuth } from '../hooks/useAdminAuth'
import './AdminPage.css'

const PAGE_SIZE = 2

const formatPrice = (price) => `${Number(price).toLocaleString('ko-KR')}원`

function ProductRow({ product }) {
  return (
    <tr>
      <td>
        <div className="admin-product-cell">
          <img src={product.image} alt={product.name} loading="lazy" />
          <div className="admin-product-text">
            <p className="admin-product-name" title={product.name}>
              {product.name}
            </p>
            <p className="admin-product-sku">{product.sku}</p>
          </div>
        </div>
      </td>
      <td className="admin-product-category">{product.category}</td>
      <td>
        <span className="admin-product-price">{formatPrice(product.price)}</span>
      </td>
      <td>
        <span className="product-sale-status">판매 중</span>
      </td>
      <td>
        <div className="admin-row-actions">
          <button type="button" className="admin-icon-button" aria-label="상품 보기">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
            </svg>
          </button>
          <button type="button" className="admin-icon-button" aria-label="상품 수정">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" />
            </svg>
          </button>
          <button type="button" className="admin-icon-button" aria-label="상품 삭제">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  )
}

function AdminProductsPage() {
  const location = useLocation()
  const { isAdmin } = useAdminAuth()
  const [products, setProducts] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [currentPage, setCurrentPage] = useState(1)
  const [categories, setCategories] = useState(['전체'])
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('전체')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCategories = useCallback(async () => {
    try {
      const categoriesData = await getProductCategories()
      setCategories(['전체', ...(categoriesData.categories || [])])
    } catch (err) {
      setError(err.message)
    }
  }, [])

  const loadProducts = useCallback(
    async (page = 1) => {
      setIsLoading(true)
      setError('')

      try {
        const productsData = await getProducts({
          page,
          limit: PAGE_SIZE,
          search: searchQuery,
          category: categoryFilter,
        })

        setProducts(productsData.products || [])
        setTotalCount(productsData.count ?? 0)
        setTotalPages(productsData.totalPages ?? 1)
        setCurrentPage(productsData.page ?? page)
      } catch (err) {
        setProducts([])
        setTotalCount(0)
        setTotalPages(1)
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    },
    [searchQuery, categoryFilter]
  )

  useEffect(() => {
    if (isAdmin) {
      loadCategories()
    }
  }, [isAdmin, loadCategories])

  useEffect(() => {
    if (isAdmin) {
      loadProducts(1)
    }
  }, [isAdmin, location.pathname, searchQuery, categoryFilter, loadProducts])

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value)
    setCurrentPage(1)
  }

  const handleCategoryChange = (event) => {
    setCategoryFilter(event.target.value)
    setCurrentPage(1)
  }

  const handlePrevPage = () => {
    if (currentPage > 1) {
      loadProducts(currentPage - 1)
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      loadProducts(currentPage + 1)
    }
  }

  const isFiltered = searchQuery.trim() !== '' || categoryFilter !== '전체'
  const footerCountText = isFiltered
    ? `검색 결과 ${totalCount}개 상품`
    : `총 ${totalCount}개 상품`

  if (!isAdmin) {
    return null
  }

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main admin-products-page">
        <h1 className="admin-title">상품 관리</h1>

        <section className="admin-card admin-products-card">
          <div className="admin-products-toolbar">
            <div className="admin-products-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                placeholder="상품명으로 검색"
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
            <select
              className="admin-products-filter"
              value={categoryFilter}
              onChange={handleCategoryChange}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {isLoading && <p className="admin-empty-message">상품을 불러오는 중...</p>}

          {error && (
            <div className="admin-products-error">
              <p className="admin-error-message">{error}</p>
              <button type="button" className="admin-secondary-button" onClick={() => loadProducts(currentPage)}>
                다시 시도
              </button>
            </div>
          )}

          {!isLoading && !error && (
            <>
              <div className="admin-table-wrap">
                <table className="admin-table admin-products-table">
                  <thead>
                    <tr>
                      <th>상품</th>
                      <th>카테고리</th>
                      <th>가격</th>
                      <th>상태</th>
                      <th>관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <ProductRow key={product._id} product={product} />
                    ))}
                  </tbody>
                </table>
              </div>

              {products.length === 0 && (
                <p className="admin-empty-message">등록된 상품이 없습니다.</p>
              )}

              <div className="admin-products-footer">
                <p>
                  {footerCountText} · {currentPage} / {totalPages} 페이지
                </p>
                <div className="admin-pagination">
                  <button
                    type="button"
                    className="admin-page-button"
                    onClick={handlePrevPage}
                    disabled={currentPage <= 1}
                  >
                    이전
                  </button>
                  <button type="button" className="admin-page-button active">
                    {currentPage}
                  </button>
                  <button
                    type="button"
                    className="admin-page-button"
                    onClick={handleNextPage}
                    disabled={currentPage >= totalPages}
                  >
                    다음
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default AdminProductsPage
