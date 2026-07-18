const cartService = require('../services/cartService');

const handleCartError = (res, error, fallbackMessage) => {
  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: '유효하지 않은 ID입니다.' });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: '이미 장바구니가 존재합니다.' });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: fallbackMessage });
};

const addItemToCart = async (req, res) => {
  try {
    const cart = await cartService.addItemToCart(req.body);

    res.status(201).json({
      message: '장바구니에 상품이 추가되었습니다.',
      cart,
    });
  } catch (error) {
    handleCartError(res, error, '장바구니 추가에 실패했습니다.');
  }
};

const getCartByUserId = async (req, res) => {
  try {
    const cart = await cartService.getCartByUserId(req.params.userId);

    res.json({ cart });
  } catch (error) {
    handleCartError(res, error, '장바구니 조회에 실패했습니다.');
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await cartService.updateCartItem(
      req.params.userId,
      req.params.productId,
      quantity
    );

    res.json({
      message: '장바구니 상품 수량이 수정되었습니다.',
      cart,
    });
  } catch (error) {
    handleCartError(res, error, '장바구니 수정에 실패했습니다.');
  }
};

const removeCartItem = async (req, res) => {
  try {
    const cart = await cartService.removeCartItem(req.params.userId, req.params.productId);

    res.json({
      message: '장바구니에서 상품이 삭제되었습니다.',
      cart,
    });
  } catch (error) {
    handleCartError(res, error, '장바구니 상품 삭제에 실패했습니다.');
  }
};

const clearCart = async (req, res) => {
  try {
    const cart = await cartService.clearCart(req.params.userId);

    res.json({
      message: '장바구니가 비워졌습니다.',
      cart,
    });
  } catch (error) {
    handleCartError(res, error, '장바구니 비우기에 실패했습니다.');
  }
};

const deleteCart = async (req, res) => {
  try {
    const cart = await cartService.deleteCart(req.params.userId);

    res.json({
      message: '장바구니가 삭제되었습니다.',
      cart,
    });
  } catch (error) {
    handleCartError(res, error, '장바구니 삭제에 실패했습니다.');
  }
};

module.exports = {
  addItemToCart,
  getCartByUserId,
  updateCartItem,
  removeCartItem,
  clearCart,
  deleteCart,
};
