const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');

const MAX_QUANTITY = 15;

const populateCart = (query) => {
  return query.populate({
    path: 'items.product',
    select: 'sku name price category image description',
  });
};

const parseQuantity = (quantity) => {
  const parsedQuantity = Number(quantity);

  if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1 || parsedQuantity > MAX_QUANTITY) {
    const error = new Error(`수량은 1 이상 ${MAX_QUANTITY} 이하의 정수여야 합니다.`);
    error.status = 400;
    throw error;
  }

  return parsedQuantity;
};

const ensureUserExists = async (userId) => {
  const user = await User.findById(userId).select('_id');

  if (!user) {
    const error = new Error('사용자를 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return user;
};

const ensureProductExists = async (productId) => {
  const product = await Product.findById(productId).select('_id');

  if (!product) {
    const error = new Error('상품을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return product;
};

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  return cart;
};

const addItemToCart = async ({ user, product, quantity = 1 }) => {
  if (!user || !product) {
    const error = new Error('사용자 ID와 상품 ID는 필수입니다.');
    error.status = 400;
    throw error;
  }

  await ensureUserExists(user);
  await ensureProductExists(product);

  const parsedQuantity = parseQuantity(quantity);
  const cart = await getOrCreateCart(user);
  const existingItem = cart.items.find(
    (item) => item.product.toString() === product.toString()
  );

  if (existingItem) {
    const nextQuantity = existingItem.quantity + parsedQuantity;

    if (nextQuantity > MAX_QUANTITY) {
      const error = new Error(`장바구니 수량은 최대 ${MAX_QUANTITY}개까지 가능합니다.`);
      error.status = 400;
      throw error;
    }

    existingItem.quantity = nextQuantity;
  } else {
    cart.items.push({ product, quantity: parsedQuantity });
  }

  await cart.save();

  return populateCart(Cart.findById(cart._id));
};

const getCartByUserId = async (userId) => {
  await ensureUserExists(userId);

  let cart = await populateCart(Cart.findOne({ user: userId }));

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await populateCart(Cart.findById(cart._id));
  }

  return cart;
};

const updateCartItem = async (userId, productId, quantity) => {
  await ensureUserExists(userId);
  await ensureProductExists(productId);

  const parsedQuantity = parseQuantity(quantity);
  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    const error = new Error('장바구니를 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  const item = cart.items.find((cartItem) => cartItem.product.toString() === productId);

  if (!item) {
    const error = new Error('장바구니에 해당 상품이 없습니다.');
    error.status = 404;
    throw error;
  }

  item.quantity = parsedQuantity;
  await cart.save();

  return populateCart(Cart.findById(cart._id));
};

const removeCartItem = async (userId, productId) => {
  await ensureUserExists(userId);

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    const error = new Error('장바구니를 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  const prevLength = cart.items.length;
  cart.items = cart.items.filter((item) => item.product.toString() !== productId);

  if (cart.items.length === prevLength) {
    const error = new Error('장바구니에 해당 상품이 없습니다.');
    error.status = 404;
    throw error;
  }

  await cart.save();

  return populateCart(Cart.findById(cart._id));
};

const clearCart = async (userId) => {
  await ensureUserExists(userId);

  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    const error = new Error('장바구니를 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  cart.items = [];
  await cart.save();

  return populateCart(Cart.findById(cart._id));
};

const deleteCart = async (userId) => {
  await ensureUserExists(userId);

  const cart = await Cart.findOneAndDelete({ user: userId });

  if (!cart) {
    const error = new Error('장바구니를 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return cart;
};

module.exports = {
  addItemToCart,
  getCartByUserId,
  updateCartItem,
  removeCartItem,
  clearCart,
  deleteCart,
};
