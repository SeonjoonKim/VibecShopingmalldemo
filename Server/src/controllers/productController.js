const productService = require('../services/productService');

const handleProductError = (res, error, fallbackMessage) => {
  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: '유효하지 않은 상품 ID입니다.' });
  }

  if (error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0];
    if (duplicateField === 'sku') {
      return res.status(409).json({ message: '이미 사용 중인 상품 SKU입니다.' });
    }
    return res.status(409).json({ message: '중복된 값이 존재합니다.' });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: fallbackMessage });
};

const createProduct = async (req, res) => {
  try {
    const product = await productService.createProduct(req.body);

    res.status(201).json({
      message: '상품이 등록되었습니다.',
      product,
    });
  } catch (error) {
    handleProductError(res, error, '상품 등록에 실패했습니다.');
  }
};

const getProducts = async (req, res) => {
  try {
    const { page, limit, search, category, all } = req.query;
    const result = await productService.getProducts({ page, limit, search, category, all });

    res.json(result);
  } catch (error) {
    handleProductError(res, error, '상품 목록 조회에 실패했습니다.');
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await productService.getProductById(req.params.id);

    res.json({ product });
  } catch (error) {
    handleProductError(res, error, '상품 조회에 실패했습니다.');
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);

    res.json({
      message: '상품이 수정되었습니다.',
      product,
    });
  } catch (error) {
    handleProductError(res, error, '상품 수정에 실패했습니다.');
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await productService.deleteProduct(req.params.id);

    res.json({
      message: '상품이 삭제되었습니다.',
      product,
    });
  } catch (error) {
    handleProductError(res, error, '상품 삭제에 실패했습니다.');
  }
};

const getCategories = (req, res) => {
  res.json({
    categories: productService.PRODUCT_CATEGORIES,
  });
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getCategories,
};
