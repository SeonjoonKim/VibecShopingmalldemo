const express = require('express');
const cartRoutes = require('./cartRoutes');
const orderRoutes = require('./orderRoutes');
const productRoutes = require('./productRoutes');
const userRoutes = require('./userRoutes');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Shopping mall API' });
});

router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/carts', cartRoutes);
router.use('/orders', orderRoutes);

module.exports = router;
