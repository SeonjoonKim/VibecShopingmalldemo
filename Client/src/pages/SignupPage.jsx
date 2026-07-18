import { useState } from 'react'
import { Link } from 'react-router-dom'
import { registerUser } from '../api/userApi'
import '../App.css'

const USER_TYPES = [
  { value: 'customer', label: '고객' },
  { value: 'admin', label: '관리자' },
]

function SignupPage() {
  const [form, setForm] = useState({
    email: '',
    name: '',
    password: '',
    user_type: 'customer',
    address: '',
  })
  const [agreements, setAgreements] = useState({
    all: false,
    terms: false,
    privacy: false,
    marketing: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setMessage({ type: '', text: '' })
  }

  const updateAgreement = (field) => (event) => {
    const checked = event.target.checked

    if (field === 'all') {
      setAgreements({
        all: checked,
        terms: checked,
        privacy: checked,
        marketing: checked,
      })
      return
    }

    const next = { ...agreements, [field]: checked }
    next.all = next.terms && next.privacy && next.marketing
    setAgreements(next)
  }

  const validateForm = () => {
    if (!form.email.trim() || !form.name.trim() || !form.password.trim()) {
      return '이메일, 이름, 비밀번호는 필수입니다.'
    }

    if (!USER_TYPES.some((type) => type.value === form.user_type)) {
      return '회원 유형은 고객 또는 관리자만 선택할 수 있습니다.'
    }

    if (!agreements.terms || !agreements.privacy) {
      return '필수 약관에 동의해주세요.'
    }

    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationError = validateForm()
    if (validationError) {
      setMessage({ type: 'error', text: validationError })
      return
    }

    setIsSubmitting(true)
    setMessage({ type: '', text: '' })

    try {
      const payload = {
        email: form.email.trim(),
        name: form.name.trim(),
        password: form.password,
        user_type: form.user_type,
      }

      if (form.address.trim()) {
        payload.address = form.address.trim()
      }

      const data = await registerUser(payload)

      setMessage({ type: 'success', text: data.message })
      setForm({
        email: '',
        name: '',
        password: '',
        user_type: 'customer',
        address: '',
      })
      setAgreements({
        all: false,
        terms: false,
        privacy: false,
        marketing: false,
      })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || '서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="signup-page">
      <div className="signup-card">
        <header className="signup-header">
          <Link to="/" className="back-link">
            메인으로
          </Link>
          <h1>회원가입</h1>
          <p>새로운 계정을 만들어 쇼핑을 시작하세요</p>
        </header>

        <form className="signup-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">이메일 *</label>
            <div className="input-wrap">
              <input
                id="email"
                type="email"
                placeholder="example@email.com"
                value={form.email}
                onChange={updateField('email')}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="name">이름 *</label>
            <div className="input-wrap">
              <input
                id="name"
                type="text"
                placeholder="홍길동"
                value={form.name}
                onChange={updateField('name')}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">비밀번호 *</label>
            <div className="input-wrap has-toggle">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="비밀번호를 입력하세요"
                value={form.password}
                onChange={updateField('password')}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
              >
                {showPassword ? '숨김' : '보기'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="user_type">회원 유형</label>
            <div className="input-wrap select-wrap">
              <select
                id="user_type"
                value={form.user_type}
                onChange={updateField('user_type')}
              >
                {USER_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="field-hint">기본값은 고객입니다.</p>
          </div>

          <div className="form-group">
            <label htmlFor="address">주소</label>
            <div className="input-wrap">
              <input
                id="address"
                type="text"
                placeholder="주소 (선택)"
                value={form.address}
                onChange={updateField('address')}
              />
            </div>
          </div>

          <section className="agreements">
            <div className="agreement-list">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={agreements.all}
                  onChange={updateAgreement('all')}
                />
                <span>전체 동의</span>
              </label>

              <div className="checkbox-row between">
                <label>
                  <input
                    type="checkbox"
                    checked={agreements.terms}
                    onChange={updateAgreement('terms')}
                  />
                  <span>이용약관 동의 (필수)</span>
                </label>
                <button type="button" className="view-link">
                  보기
                </button>
              </div>

              <div className="checkbox-row between">
                <label>
                  <input
                    type="checkbox"
                    checked={agreements.privacy}
                    onChange={updateAgreement('privacy')}
                  />
                  <span>개인정보처리방침 동의 (필수)</span>
                </label>
                <button type="button" className="view-link">
                  보기
                </button>
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={agreements.marketing}
                  onChange={updateAgreement('marketing')}
                />
                <span>마케팅 정보 수신 동의 (선택)</span>
              </label>
            </div>
          </section>

          {message.text && (
            <p className={`form-message ${message.type}`}>{message.text}</p>
          )}

          <button type="submit" className="submit-button" disabled={isSubmitting}>
            {isSubmitting ? '가입 중...' : '회원가입하기'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default SignupPage
