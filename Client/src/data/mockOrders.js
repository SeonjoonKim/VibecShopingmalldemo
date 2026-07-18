export const MOCK_ORDERS = [
  {
    _id: 'mock-order-1',
    orderNumber: 'ORD-20260710-0001',
    status: '주문접수',
    totalAmount: 29000,
    paymentMethod: '신용카드',
    recipientName: '김테크',
    recipientPhone: '010-1111-2222',
    shippingAddress: '서울시 강남구 테헤란로 123',
    createdAt: '2026-07-10T09:20:00.000Z',
    user: {
      name: '김테크',
      email: 'kim.tech@example.com',
    },
    items: [
      {
        product: '6a54b91350ceab4eb667bda4',
        sku: 'KEYBOARD01',
        name: 'QUASIO Wireless Keyboard, 2.4G Full-Sized Ergonomic Wireless Computer Keyboard with Wrist Rest for Windows, Mac OS Laptop/PC/Desktop/Notebook(Black)',
        price: 29000,
        image: 'https://res.cloudinary.com/rjmhvuay/image/upload/v1783937286/yzzcbfmeyei9kfvlgd0m.jpg',
        category: '주변기기',
        quantity: 1,
      },
    ],
  },
  {
    _id: 'mock-order-2',
    orderNumber: 'ORD-20260708-0003',
    status: '상품준비중',
    totalAmount: 95350,
    paymentMethod: '카카오페이',
    recipientName: '김테크',
    recipientPhone: '010-1111-2222',
    shippingAddress: '서울시 강남구 테헤란로 123',
    createdAt: '2026-07-08T14:05:00.000Z',
    user: {
      name: '김테크',
      email: 'kim.tech@example.com',
    },
    items: [
      {
        product: '6a54b87750ceab4eb667bda2',
        sku: 'MOUSE01',
        name: 'Logitech M185 Wireless Mouse, 2.4GHz with USB Mini Receiver, 12-Month Battery Life, 1000 DPI Optical Tracking, Ambidextrous, Compatible with PC, Mac, Laptop - Swift Grey',
        price: 22350,
        image: 'https://res.cloudinary.com/rjmhvuay/image/upload/v1783937107/mraqwkywc86nxe38rhlj.jpg',
        category: '주변기기',
        quantity: 1,
      },
      {
        product: '6a54b95e50ceab4eb667bda5',
        sku: 'USB01',
        name: 'GIGASTONE 128GB Dual USB Flash Drive 2-Pack, USB 3.2 Gen 1, 2-in-1 USB C+A, Speed Up to 100MB/s, Head Cap Design Thumb Drive, Plug & Play for Smartphone/PC/Mac/TV/Car Audio, USB 2.0/3.0/3.1 Compatible',
        price: 73000,
        image: 'https://res.cloudinary.com/rjmhvuay/image/upload/v1783937363/ul0lnjbt2nqyvqigthwn.jpg',
        category: '주변기기',
        quantity: 1,
      },
    ],
  },
  {
    _id: 'mock-order-3',
    orderNumber: 'ORD-20260705-0002',
    status: '배송중',
    totalAmount: 224000,
    paymentMethod: '네이버페이',
    recipientName: '김테크',
    recipientPhone: '010-3333-4444',
    shippingAddress: '경기도 성남시 분당구 판교역로 235',
    createdAt: '2026-07-05T11:40:00.000Z',
    user: {
      name: '김테크',
      email: 'kim.tech@example.com',
    },
    items: [
      {
        product: '6a54b78d50ceab4eb667bda0',
        sku: 'MONITOR01',
        name: 'Z-Edge 27 inch Curved Gaming Monitor, QHD 1440P 165Hz 144Hz Curved 1500R Computer Monitor, MPRT 1ms Monitor Gaming, 16.7M Colors, UG27Q Frameless Bezel, 2X DP 1.4 Ports and 2X HDMI 2.0 Ports',
        price: 224000,
        image: 'https://res.cloudinary.com/rjmhvuay/image/upload/v1783936894/d3lvpscjzade1cksywup.jpg',
        category: '모니터',
        quantity: 1,
      },
    ],
  },
  {
    _id: 'mock-order-4',
    orderNumber: 'ORD-20260628-0011',
    status: '배송완료',
    totalAmount: 420000,
    paymentMethod: '계좌이체',
    recipientName: '김테크',
    recipientPhone: '010-5555-6666',
    shippingAddress: '부산시 해운대구 센텀중앙로 97',
    createdAt: '2026-06-28T16:15:00.000Z',
    user: {
      name: '김테크',
      email: 'kim.tech@example.com',
    },
    items: [
      {
        product: '6a54b8d650ceab4eb667bda3',
        sku: 'NOTEBOOK01',
        name: 'Phatom 15.6" FHD Laptop Computers, Compatible with Windows 11, Pentium Gold (Beats Pentium, Celeron), Cooling Fan, 4GB RAM, 128GB SSD, Up to 2TB, HDMI, for Business, Student',
        price: 420000,
        image: 'https://res.cloudinary.com/rjmhvuay/image/upload/v1783937214/v0eok7pvd7snesbmytyf.jpg',
        category: '노트북',
        quantity: 1,
      },
    ],
  },
  {
    _id: 'mock-order-5',
    orderNumber: 'ORD-20260620-0007',
    status: '주문취소',
    totalAmount: 943000,
    paymentMethod: '신용카드',
    recipientName: '김테크',
    recipientPhone: '010-7777-8888',
    shippingAddress: '서울시 마포구 월드컵북로 396',
    createdAt: '2026-06-20T08:50:00.000Z',
    user: {
      name: '김테크',
      email: 'kim.tech@example.com',
    },
    items: [
      {
        product: '6a54b6dd50ceab4eb667bd9e',
        sku: 'VGA01',
        name: 'GIGABYTE GeForce RTX 5070 WINDFORCE OC SFF 12G Graphics Card, 12GB 192-bit GDDR7, PCIe 5.0, WINDFORCE Cooling System, GV-N5070WF3OC-12GD Video Card',
        price: 943000,
        image: 'https://res.cloudinary.com/rjmhvuay/image/upload/v1783936717/gnhs39183ir6wugcj4vj.jpg',
        category: '그래픽카드',
        quantity: 1,
      },
    ],
  },
]

export const isMockOrderId = (orderId) => String(orderId || '').startsWith('mock-order-')

export const getMockOrders = ({ status, search } = {}) => {
  let orders = [...MOCK_ORDERS]

  if (status && status !== '전체') {
    orders = orders.filter((order) => order.status === status)
  }

  const keyword = (search || '').trim().toLowerCase()
  if (keyword) {
    orders = orders.filter((order) => {
      const orderNumber = (order.orderNumber || '').toLowerCase()
      const recipientName = (order.recipientName || '').toLowerCase()
      const userName = (order.user?.name || '').toLowerCase()
      const userEmail = (order.user?.email || '').toLowerCase()

      return (
        orderNumber.includes(keyword) ||
        recipientName.includes(keyword) ||
        userName.includes(keyword) ||
        userEmail.includes(keyword)
      )
    })
  }

  return orders
}
