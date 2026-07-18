const orderService = require('../services/orderService');

const handleOrderError = (res, error, fallbackMessage) => {
  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: '유효하지 않은 주문 ID입니다.' });
  }

  if (error.code === 11000) {
    const duplicateField = Object.keys(error.keyPattern || {})[0];
    if (duplicateField === 'orderNumber') {
      return res.status(409).json({ message: '이미 사용 중인 주문번호입니다.' });
    }
    return res.status(409).json({ message: '중복된 값이 존재합니다.' });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: fallbackMessage });
};

const createOrder = async (req, res) => {
  try {
    const order = await orderService.createOrder(req.body);

    res.status(201).json({
      message: '주문이 완료되었습니다.',
      order,
    });
  } catch (error) {
    handleOrderError(res, error, '주문 생성에 실패했습니다.');
  }
};

const getOrders = async (req, res) => {
  try {
    const { userId, status, search } = req.query;
    const orders = await orderService.getOrders({ userId, status, search });

    res.json({
      count: orders.length,
      orders,
    });
  } catch (error) {
    handleOrderError(res, error, '주문 목록 조회에 실패했습니다.');
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await orderService.getOrderById(req.params.id);

    res.json({ order });
  } catch (error) {
    handleOrderError(res, error, '주문 조회에 실패했습니다.');
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status);

    res.json({
      message: '주문 상태가 수정되었습니다.',
      order,
    });
  } catch (error) {
    handleOrderError(res, error, '주문 상태 수정에 실패했습니다.');
  }
};

const deleteOrder = async (req, res) => {
  try {
    const order = await orderService.deleteOrder(req.params.id);

    res.json({
      message: '주문이 삭제되었습니다.',
      order,
    });
  } catch (error) {
    handleOrderError(res, error, '주문 삭제에 실패했습니다.');
  }
};

const getOrderStatuses = (req, res) => {
  res.json({
    statuses: orderService.getOrderStatuses(),
  });
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  getOrderStatuses,
};
