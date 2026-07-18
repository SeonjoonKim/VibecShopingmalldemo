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

export const getAllProducts = async ({ search = '', category = '' } = {}) => {
  const params = new URLSearchParams({ all: 'true' })

  if (search.trim()) {
    params.set('search', search.trim())
  }

  if (category && category !== '전체') {
    params.set('category', category)
  }

  let response

  try {
    response = await apiFetch(`/api/products?${params.toString()}`)
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '상품 목록 조회에 실패했습니다.')
}

export const getProducts = async ({ page = 1, limit = 2, search = '', category = '' } = {}) => {
  const params = new URLSearchParams()

  params.set('page', String(page))
  params.set('limit', String(limit))

  if (search.trim()) {
    params.set('search', search.trim())
  }

  if (category && category !== '전체') {
    params.set('category', category)
  }

  let response

  try {
    response = await apiFetch(`/api/products?${params.toString()}`)
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '상품 목록 조회에 실패했습니다.')
}

export const getProductById = async (id) => {
  let response

  try {
    response = await apiFetch(`/api/products/${id}`)
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '상품 조회에 실패했습니다.')
}

export const getProductCategories = async () => {
  let response

  try {
    response = await apiFetch('/api/products/categories')
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '카테고리 조회에 실패했습니다.')
}

export const createProduct = async (productData) => {
  let response

  try {
    response = await apiFetch('/api/products/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    })
  } catch {
    throw new Error('서버에 연결할 수 없습니다. Server를 먼저 실행해주세요.')
  }

  return parseResponse(response, '상품 등록에 실패했습니다.')
}
