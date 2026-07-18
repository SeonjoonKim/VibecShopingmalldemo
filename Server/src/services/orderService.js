const Order = require('../models/Order');
const { ORDER_STATUSES, PAYMENT_METHODS } = require('../models/Order');
const Cart = require('../models/Cart');
const User = require('../models/User');
const Product = require('../models/Product');
const { clearCart } = require('./cartService');

const populateOrder = (query) => {
  return query
    .populate({
      path: 'user',
      select: 'name email address',
    })
    .populate({
      path: 'items.product',
      select: 'sku name price category image',
    });
};

const ensureUserExists = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error('사용자를 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return user;
};

const generateOrderNumber = async () => {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');

  const prefix = `ORD-${datePart}-`;
  const latestOrder = await Order.findOne({
    orderNumber: new RegExp(`^${prefix}`),
  })
    .sort({ orderNumber: -1 })
    .select('orderNumber');

  let sequence = 1;

  if (latestOrder?.orderNumber) {
    const lastSequence = Number(latestOrder.orderNumber.split('-').pop());
    if (!Number.isNaN(lastSequence)) {
      sequence = lastSequence + 1;
    }
  }

  return `${prefix}${String(sequence).padStart(4, '0')}`;
};

const buildOrderItemsFromCart = async (cart) => {
  if (!cart?.items?.length) {
    const error = new Error('장바구니가 비어 있습니다.');
    error.status = 400;
    throw error;
  }

  const orderItems = [];

  for (const item of cart.items) {
    const product = await Product.findById(item.product);

    if (!product) {
      const error = new Error('장바구니에 존재하지 않는 상품이 포함되어 있습니다.');
      error.status = 400;
      throw error;
    }

    orderItems.push({
      product: product._id,
      sku: product.sku,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: item.quantity,
    });
  }

  return orderItems;
};

const calculateTotalAmount = (items) => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

const createOrder = async ({
  user,
  shippingAddress,
  recipientName,
  recipientPhone,
  paymentMethod,
}) => {
  if (!user) {
    const error = new Error('사용자 ID는 필수입니다.');
    error.status = 400;
    throw error;
  }

  const existingUser = await ensureUserExists(user);

  const address = (shippingAddress || existingUser.address || '').trim();
  const name = (recipientName || existingUser.name || '').trim();
  const selectedPaymentMethod = (paymentMethod || '').trim();

  if (!address) {
    const error = new Error('배송지는 필수입니다.');
    error.status = 400;
    throw error;
  }

  if (!name) {
    const error = new Error('수령인 이름은 필수입니다.');
    error.status = 400;
    throw error;
  }

  if (!PAYMENT_METHODS.includes(selectedPaymentMethod)) {
    const error = new Error('유효하지 않은 결제 방법입니다.');
    error.status = 400;
    throw error;
  }

  const cart = await Cart.findOne({ user });

  if (!cart) {
    const error = new Error('장바구니를 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  const items = await buildOrderItemsFromCart(cart);
  const totalAmount = calculateTotalAmount(items);
  const orderNumber = await generateOrderNumber();

  const order = await Order.create({
    orderNumber,
    user,
    items,
    totalAmount,
    status: '주문접수',
    shippingAddress: address,
    recipientName: name,
    paymentMethod: selectedPaymentMethod,
    ...(recipientPhone !== undefined &&
      recipientPhone !== '' && { recipientPhone: recipientPhone.trim() }),
  });

  await clearCart(user);

  return populateOrder(Order.findById(order._id));
};

const getOrders = async ({ userId, status, search } = {}) => {
  const filter = {};

  if (userId) {
    await ensureUserExists(userId);
    filter.user = userId;
  }

  if (status) {
    if (!ORDER_STATUSES.includes(status)) {
      const error = new Error(
        `주문 상태는 ${ORDER_STATUSES.join(', ')} 중 하나여야 합니다.`
      );
      error.status = 400;
      throw error;
    }
    filter.status = status;
  }

  let orders = await populateOrder(Order.find(filter).sort({ createdAt: -1 }));

  const keyword = (search || '').trim().toLowerCase();
  if (keyword) {
    orders = orders.filter((order) => {
      const orderNumber = (order.orderNumber || '').toLowerCase();
      const recipientName = (order.recipientName || '').toLowerCase();
      const userName = (order.user?.name || '').toLowerCase();
      const userEmail = (order.user?.email || '').toLowerCase();

      return (
        orderNumber.includes(keyword) ||
        recipientName.includes(keyword) ||
        userName.includes(keyword) ||
        userEmail.includes(keyword)
      );
    });
  }

  return orders;
};

const getOrderById = async (id) => {
  const order = await populateOrder(Order.findById(id));

  if (!order) {
    const error = new Error('주문을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return order;
};

const updateOrderStatus = async (id, status) => {
  if (!status || !ORDER_STATUSES.includes(status)) {
    const error = new Error(
      `주문 상태는 ${ORDER_STATUSES.join(', ')} 중 하나여야 합니다.`
    );
    error.status = 400;
    throw error;
  }

  const order = await populateOrder(
    Order.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    )
  );

  if (!order) {
    const error = new Error('주문을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return order;
};

const deleteOrder = async (id) => {
  const order = await Order.findByIdAndDelete(id);

  if (!order) {
    const error = new Error('주문을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  return order;
};

const getOrderStatuses = () => ORDER_STATUSES;

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  getOrderStatuses,
};
