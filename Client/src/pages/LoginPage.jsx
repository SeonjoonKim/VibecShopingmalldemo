import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../api/userApi'
import { getToken, getUser, saveAuth } from '../utils/auth'
import '../App.css'

function Icon({ children }) {
  return (
    <span className="input-icon" aria-hidden="true">
      {children}
    </span>
  )
}

function LoginPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const token = getToken()
    const user = getUser()

    if (token && user) {
      navigate('/', { replace: true, state: { user } })
    }
  }, [navigate])

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setMessage({ type: '', text: '' })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.email.trim() || !form.password.trim()) {
      setMessage({ type: 'error', text: '이메일과 비밀번호를 입력해주세요.' })
      return
    }

    setIsSubmitting(true)
    setMessage({ type: '', text: '' })

    try {
      const data = await loginUser({
        email: form.email.trim(),
        password: form.password,
      })

      saveAuth({
        token: data.token,
        user: data.user,
        rememberMe,
      })

      setMessage({ type: 'success', text: data.message })
      navigate('/', { replace: true, state: { user: data.user } })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <header className="login-header">
          <h1>로그인</h1>
          <p>계정에 로그인하여 쇼핑을 시작하세요</p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">이메일</label>
            <div className="input-wrap has-icon">
              <Icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </Icon>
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
            <label htmlFor="password">비밀번호</label>
            <div className="input-wrap has-toggle has-icon">
              <Icon>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              </Icon>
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
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                  {showPassword ? (
                    <>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-10-8-10-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <path d="M1 1l22 22" />
                    </>
                  ) : (
                    <>
                      <path d="M1 12s3-8 11-8 11 8 11 8-3 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>

          <div className="login-options">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              <span>로그인 상태 유지</span>
            </label>
            <button type="button" className="text-link">
              비밀번호 찾기
            </button>
          </div>

          {message.text && (
            <p className={`form-message ${message.type}`}>{message.text}</p>
          )}

          <button type="submit" className="submit-button" disabled={isSubmitting}>
            {isSubmitting ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <div className="divider">
          <span>또는</span>
        </div>

        <div className="social-buttons">
          <button type="button" className="social-button">
            <span className="social-icon google">G</span>
            Google로 로그인
          </button>
          <button type="button" className="social-button">
            <span className="social-icon facebook">f</span>
            Facebook으로 로그인
          </button>
          <button type="button" className="social-button">
            <span className="social-icon apple" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                <path d="M16.365 12.682c.02 2.144 1.873 2.864 1.888 2.871-.016.05-.295 1.01-.974 2.001-.587.85-1.198 1.698-2.156 1.715-.94.016-1.24-.55-2.315-.55-1.075 0-1.412.534-2.303.567-.96.033-1.69-.97-2.282-1.816-1.24-1.79-2.188-5.05-.912-7.254.637-1.102 1.774-1.8 3.007-1.818.936-.016 1.818.63 2.388.63.57 0 1.64-.78 2.767-.666.471.02 1.797.19 2.648 1.43-.067.042-1.582.924-1.562 2.76zM13.922 4.38c.515-.625 1.33-1.043 2.11-1.075.1 1.045-.304 2.08-.89 2.86-.47.607-1.27 1.08-2.04 1.015-.11-.99.35-2.02.82-2.8z" />
              </svg>
            </span>
            Apple로 로그인
          </button>
        </div>

        <p className="login-footer">
          아직 계정이 없으신가요? <Link to="/signup">회원가입</Link>
        </p>
      </div>
    </div>
  )
}

export default LoginPage
