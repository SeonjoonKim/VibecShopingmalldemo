export const CATEGORIES = [
  '전체',
  'CPU',
  '그래픽카드',
  '메모리',
  '저장장치',
  '노트북',
  '브랜드PC',
  '모니터',
  '주변기기',
]

export const FEATURES = [
  { icon: '🚚', title: '무료 배송', description: '5만원 이상 구매 시' },
  { icon: '📦', title: '정품 보증', description: '모든 제품 정식 유통' },
  { icon: '📉', title: '최저가 도전', description: '더 낮은 가격 찾아주세요' },
]

export const PRODUCTS = [
  {
    id: 1,
    brand: 'Intel',
    name: 'Intel Core i9-14900K 프로세서',
    price: 689000,
    originalPrice: 789000,
    category: 'CPU',
    stock: 'plenty',
    sale: true,
    image:
      'https://images.unsplash.com/photo-1555617981-dac3880eac6e?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 2,
    brand: 'NVIDIA',
    name: 'NVIDIA RTX 4080 SUPER',
    price: 1450000,
    category: '그래픽카드',
    stock: 3,
    sale: true,
    image:
      'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 3,
    brand: 'Samsung',
    name: 'Samsung 990 PRO 2TB',
    price: 285000,
    category: '저장장치',
    stock: 'plenty',
    sale: false,
    image:
      'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 4,
    brand: 'ASUS',
    name: 'ASUS ROG Strix G16',
    price: 1890000,
    originalPrice: 2150000,
    category: '노트북',
    stock: 2,
    sale: true,
    image:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 5,
    brand: 'LG',
    name: 'LG UltraGear 27GP850',
    price: 389000,
    category: '모니터',
    stock: 'plenty',
    sale: false,
    image:
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 6,
    brand: 'Corsair',
    name: 'Corsair Vengeance DDR5 32GB',
    price: 159000,
    originalPrice: 189000,
    category: '메모리',
    stock: 'plenty',
    sale: true,
    image:
      'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 7,
    brand: 'Samsung',
    name: '삼성전자 갤럭시북4 Pro',
    price: 1750000,
    category: '노트북',
    stock: 5,
    sale: false,
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 8,
    brand: 'Logitech',
    name: 'Logitech MX Master 3S',
    price: 99000,
    category: '주변기기',
    stock: 'plenty',
    sale: false,
    image:
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=400&q=80',
  },
]
