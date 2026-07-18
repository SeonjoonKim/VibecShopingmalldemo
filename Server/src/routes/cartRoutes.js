const express = require('express');
const {
  addItemToCart,
  getCartByUserId,
  updateCartItem,
  removeCartItem,
  clearCart,
  deleteCart,
} = require('../controllers/cartController');

const router = express.Router();

router.post('/', addItemToCart);
router.get('/:userId', getCartByUserId);
router.put('/:userId/items/:productId', updateCartItem);
router.delete('/:userId/items/:productId', removeCartItem);
router.delete('/:userId/items', clearCart);
router.delete('/:userId', deleteCart);

module.exports = router;
