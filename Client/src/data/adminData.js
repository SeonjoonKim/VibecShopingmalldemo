export const STATS = [
  {
    id: 'products',
    label: '전체 상품',
    value: '8',
    trend: '+3',
    trendType: 'positive',
    icon: 'box',
  },
  {
    id: 'orders',
    label: '전체 주문',
    value: '4',
    trend: '+12',
    trendType: 'positive',
    icon: 'cart',
  },
  {
    id: 'sales',
    label: '총 매출',
    value: '5,735,000원',
    trend: '+9.2%',
    trendType: 'positive',
    icon: 'sales',
  },
  {
    id: 'pending',
    label: '처리 대기',
    value: '1',
    trend: '긴급',
    trendType: 'urgent',
    icon: 'alert',
  },
]

export const RECENT_ORDERS = [
  {
    id: 'ORD-2024-001',
    customer: '김철수',
    product: 'Intel Core i9-14900K 프로세서',
    status: '배송완료',
    amount: 689000,
  },
  {
    id: 'ORD-2024-002',
    customer: '이영희',
    product: 'Samsung 990 PRO 2TB NVMe SSD',
    status: '배송중',
    amount: 285000,
  },
  {
    id: 'ORD-2024-003',
    customer: '박민수',
    product: 'Corsair Vengeance DDR5 32GB RAM',
    status: '상품준비중',
    amount: 159000,
  },
  {
    id: 'ORD-2024-004',
    customer: '정수진',
    product: 'ASUS ROG Strix G16CH 게이밍 PC',
    status: '주문접수',
    amount: 2990000,
  },
]

export const LOW_STOCK_ITEMS = [
  {
    id: 1,
    name: 'NVIDIA RTX 4080 SUPER 그래픽카드',
    category: '그래픽카드',
    stock: 3,
  },
]

export const STATUS_CLASS = {
  배송완료: 'delivered',
  배송중: 'shipping',
  상품준비중: 'preparing',
  주문접수: 'received',
  주문취소: 'cancelled',
}

export const formatPrice = (price) => `${price.toLocaleString('ko-KR')}원`
