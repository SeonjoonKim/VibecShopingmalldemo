const mongoose = require('mongoose');

const PRODUCT_CATEGORIES = [
  'CPU',
  '메모리',
  '그래픽카드',
  '저장장치',
  '모니터',
  '주변기기',
  '노트북',
  '브랜드PC',
];

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, '상품 SKU는 필수입니다.'],
      unique: true,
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
    category: {
      type: String,
      required: [true, '상품 카테고리는 필수입니다.'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: '유효하지 않은 상품 카테고리입니다.',
      },
    },
    image: {
      type: String,
      required: [true, '상품 이미지는 필수입니다.'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Product', productSchema);
module.exports.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
