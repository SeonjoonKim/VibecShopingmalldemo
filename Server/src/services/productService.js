const Product = require('../models/Product');
const { PRODUCT_CATEGORIES } = require('../models/Product');

const validateCategory = (category) => {
  if (!PRODUCT_CATEGORIES.includes(category)) {
    const error = new Error(
      `상품 카테고리는 ${PRODUCT_CATEGORIES.join(', ')} 중 하나여야 합니다.`
    );
    error.status = 400;
    throw error;
  }
};

const parsePrice = (price) => {
  const parsedPrice = Number(price);

  if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    const error = new Error('상품 가격은 0 이상의 숫자여야 합니다.');
    error.status = 400;
    throw error;
  }

  return parsedPrice;
};

const validateCreateInput = ({ sku, name, price, category, image }) => {
  if (!sku || !name || price === undefined || price === null || !category || !image) {
    const error = new Error('상품 SKU, 이름, 가격, 카테고리, 이미지는 필수입니다.');
    error.status = 400;
    throw error;
  }

  validateCategory(category);
};

const buildUpdateData = (data) => {
  const { sku, name, price, category, image, description } = data;
  const updateData = {};

  if (sku !== undefined) updateData.sku = sku.trim();
  if (name !== undefined) updateData.name = name.trim();
  if (price !== undefined) updateData.price = parsePrice(price);
  if (category !== undefined) {
    validateCategory(category);
    updateData.category = category;
  }
  if (image !== undefined) updateData.image = image.trim();
  if (description !== undefined) updateData.description = description.trim();

  return updateData;
};

const createProduct = async (productData) => {
  const { sku, name, price, category, image, description } = productData;

  validateCreateInput({ sku, name, price, category, image });

  const product = await Product.create({
    sku: sku.trim(),
    name: name.trim(),
    price: parsePrice(price),
    category,
    image: image.trim(),
    ...(description !== undefined && description !== '' && { description: description.trim() }),
  });

  return product;
};

const getProducts = async ({ page = 1, limit = 2, search = '', category = '', all = false } = {}) => {
  const filter = {};

  if (category && category !== '전체') {
    filter.category = category;
  }

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    const searchRegex = new RegExp(trimmedSearch, 'i');
    filter.$or = [{ name: searchRegex }, { sku: searchRegex }];
  }

  if (all === true || all === 'true') {
    const products = await Product.find(filter).sort({ createdAt: -1 });
    const count = products.length;

    return {
      products,
      count,
      page: 1,
      limit: count,
      totalPages: 1,
    };
  }

  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.max(1, Number(limit) || 2);
  const skip = (parsedPage - 1) * parsedLimit;

  const [products, count] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parsedLimit),
    Product.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(count / parsedLimit));

  return {
    products,
    count,
    page: parsedPage,
    limit: parsedLimit,
    totalPages,
  };
};

const getProductById = async (id) => {
  const product = await Product.findById(id);

  if (!product) {
    const error = new Error('상품을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return product;
};

const updateProduct = async (id, data) => {
  const updateData = buildUpdateData(data);

  if (Object.keys(updateData).length === 0) {
    const error = new Error('수정할 항목이 없습니다.');
    error.status = 400;
    throw error;
  }

  const product = await Product.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    const error = new Error('상품을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return product;
};

const deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);

  if (!product) {
    const error = new Error('상품을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return product;
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  PRODUCT_CATEGORIES,
};
