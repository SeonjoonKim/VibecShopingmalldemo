const mongoose = require('mongoose');
const { PRODUCT_CATEGORIES } = require('./Product');

const ORDER_STATUSES = [
  '주문접수',
  '상품준비중',
  '배송중',
  '배송완료',
  '주문취소',
];

const PAYMENT_METHODS = ['신용카드', '계좌이체', '카카오페이', '네이버페이'];

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, '상품은 필수입니다.'],
    },
    sku: {
      type: String,
      required: [true, '상품 SKU는 필수입니다.'],
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, '상품 이름은 필수입니다.'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, '상품 가격은 필수입니다.'],
      min: [0, '상품 가격은 0 이상이어야 합니다.'],
    },
    image: {
      type: String,
      required: [true, '상품 이미지는 필수입니다.'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, '상품 카테고리는 필수입니다.'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: '유효하지 않은 상품 카테고리입니다.',
      },
    },
    quantity: {
      type: Number,
      required: [true, '수량은 필수입니다.'],
      min: [1, '수량은 1개 이상이어야 합니다.'],
      max: [15, '수량은 최대 15개까지 가능합니다.'],
    },
  },
  {
    _id: false,
  }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: [true, '주문번호는 필수입니다.'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, '주문자 정보는 필수입니다.'],
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: '주문 상품은 1개 이상이어야 합니다.',
      },
    },
    totalAmount: {
      type: Number,
      required: [true, '총 결제 금액은 필수입니다.'],
      min: [0, '총 결제 금액은 0 이상이어야 합니다.'],
    },
    status: {
      type: String,
      required: [true, '주문 상태는 필수입니다.'],
      enum: {
        values: ORDER_STATUSES,
        message: '유효하지 않은 주문 상태입니다.',
      },
      default: '주문접수',
    },
    shippingAddress: {
      type: String,
      required: [true, '배송지는 필수입니다.'],
      trim: true,
    },
    recipientName: {
      type: String,
      required: [true, '수령인 이름은 필수입니다.'],
      trim: true,
    },
    recipientPhone: {
      type: String,
      trim: true,
    },
    paymentMethod: {
      type: String,
      required: [true, '결제 방법은 필수입니다.'],
      enum: {
        values: PAYMENT_METHODS,
        message: '유효하지 않은 결제 방법입니다.',
      },
      default: '신용카드',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
