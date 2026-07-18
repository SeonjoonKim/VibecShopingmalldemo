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

export const createOrder = async (orderData) => {
  let response

  try {
    response = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    })
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '주문 생성에 실패했습니다.')
}

export const getOrders = async ({ userId, status, search } = {}) => {
  const params = new URLSearchParams()

  if (userId) {
    params.set('userId', userId)
  }

  if (status) {
    params.set('status', status)
  }

  if (search) {
    params.set('search', search)
  }

  const query = params.toString()
  let response

  try {
    response = await apiFetch(`/api/orders${query ? `?${query}` : ''}`)
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '주문 목록 조회에 실패했습니다.')
}

export const getOrderStatuses = async () => {
  let response

  try {
    response = await apiFetch('/api/orders/statuses')
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '주문 상태 목록 조회에 실패했습니다.')
}

export const updateOrderStatus = async (orderId, status) => {
  let response

  try {
    response = await apiFetch(`/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '주문 상태 수정에 실패했습니다.')
}
