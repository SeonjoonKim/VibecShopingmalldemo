import { apiFetch } from './client'

export const registerUser = async (userData) => {
  const response = await apiFetch('/api/users/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || '회원가입에 실패했습니다.')
  }

  return data
}

export const loginUser = async ({ email, password }) => {
  let response

  try {
    response = await apiFetch('/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    })
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || '로그인에 실패했습니다.')
  }

  if (!data.token || !data.user) {
    throw new Error('로그인 응답이 올바르지 않습니다.')
  }

  return data
}
