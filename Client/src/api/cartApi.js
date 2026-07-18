import { apiFetch } from './client'

const parseResponse = async (response, fallbackMessage) => {
  let data

  try {
    data = await response.json()
  } catch {
    throw new Error(fallbackMessage)
  }

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage)
  }

  return data
}

export const addToCart = async ({ user, product, quantity = 1 }) => {
  let response

  try {
    response = await apiFetch('/api/carts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user, product, quantity }),
    })
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '장바구니 추가에 실패했습니다.')
}

export const getCartByUserId = async (userId) => {
  let response

  try {
    response = await apiFetch(`/api/carts/${userId}`)
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '장바구니 조회에 실패했습니다.')
}

export const updateCartItem = async (userId, productId, quantity) => {
  let response

  try {
    response = await apiFetch(`/api/carts/${userId}/items/${productId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    })
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '장바구니 수정에 실패했습니다.')
}

export const removeCartItem = async (userId, productId) => {
  let response

  try {
    response = await apiFetch(`/api/carts/${userId}/items/${productId}`, {
      method: 'DELETE',
    })
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '장바구니 상품 삭제에 실패했습니다.')
}

export const getCartItemCount = (cart) => {
  if (!cart?.items?.length) {
    return 0
  }

  return cart.items.reduce((sum, item) => sum + (item.quantity || 0), 0)
}
