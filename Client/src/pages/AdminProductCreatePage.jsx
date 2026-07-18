import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createProduct, getProductCategories } from '../api/productApi'
import AdminSidebar from '../components/admin/AdminSidebar'
import CloudinaryImageUpload from '../components/admin/CloudinaryImageUpload'
import { useAdminAuth } from '../hooks/useAdminAuth'
import './AdminPage.css'

const INITIAL_FORM = {
  sku: '',
  name: '',
  price: '',
  category: '',
  image: '',
  description: '',
}

function AdminProductCreatePage() {
  const navigate = useNavigate()
  const { isAdmin } = useAdminAuth()
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(INITIAL_FORM)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getProductCategories()
        setCategories(data.categories || [])
      } catch (err) {
        setMessage({ type: 'error', text: err.message })
      }
    }

    if (isAdmin) {
      fetchCategories()
    }
  }, [isAdmin])

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setMessage({ type: '', text: '' })
  }

  const handleImageChange = useCallback((imageUrl) => {
    setForm((prev) => ({ ...prev, image: imageUrl }))
    setMessage({ type: '', text: '' })
  }, [])

  const handleImageError = useCallback((text) => {
    setMessage({ type: 'error', text })
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.sku.trim() || !form.name.trim() || !form.price || !form.category || !form.image.trim()) {
      setMessage({ type: 'error', text: 'SKU, 상품명, 가격, 카테고리, 이미지는 필수입니다.' })
      return
    }

    setIsSubmitting(true)
    setMessage({ type: '', text: '' })

    try {
      const data = await createProduct({
        sku: form.sku.trim(),
        name: form.name.trim(),
        price: Number(form.price),
        category: form.category,
        image: form.image.trim(),
        ...(form.description.trim() && { description: form.description.trim() }),
      })

      setMessage({ type: 'success', text: data.message })
      navigate('/admin/products', { replace: true })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-page-header">
          <div>
            <Link to="/admin/products" className="admin-back-inline">
              ← 상품 관리로 돌아가기
            </Link>
            <h1 className="admin-title">상품 등록</h1>
          </div>
        </div>

        <section className="admin-card admin-form-card">
          <form className="admin-product-form" onSubmit={handleSubmit}>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label htmlFor="sku">상품 SKU</label>
                <input
                  id="sku"
                  type="text"
                  placeholder="예: CPU-I9-14900K"
                  value={form.sku}
                  onChange={updateField('sku')}
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="category">상품 카테고리</label>
                <select id="category" value={form.category} onChange={updateField('category')}>
                  <option value="">카테고리 선택</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label htmlFor="name">상품 이름</label>
                <input
                  id="name"
                  type="text"
                  placeholder="상품 이름을 입력하세요"
                  value={form.name}
                  onChange={updateField('name')}
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="price">상품 가격</label>
                <input
                  id="price"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.price}
                  onChange={updateField('price')}
                />
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label>상품 이미지</label>
                <CloudinaryImageUpload
                  value={form.image}
                  onChange={handleImageChange}
                  onError={handleImageError}
                />
              </div>

              <div className="admin-form-group admin-form-group-full">
                <label htmlFor="description">
                  상품 설명 <span className="admin-optional">(선택)</span>
                </label>
                <textarea
                  id="description"
                  rows="5"
                  placeholder="상품 설명을 입력하세요"
                  value={form.description}
                  onChange={updateField('description')}
                />
              </div>
            </div>

            {message.text && (
              <p className={`admin-form-message ${message.type}`}>{message.text}</p>
            )}

            <div className="admin-form-actions">
              <Link to="/admin/products" className="admin-secondary-button">
                취소
              </Link>
              <button type="submit" className="admin-primary-button" disabled={isSubmitting}>
                {isSubmitting ? '등록 중...' : '상품 등록'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

export default AdminProductCreatePage
