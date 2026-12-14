const express = require('express');
const productController = require('../controllers/productController');
const stockController = require('../controllers/stockController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// All product routes require authentication
router.use(requireAuth);

router.get('/', productController.getProducts);
router.post('/', productController.createProduct);
router.get('/:id', productController.getProduct);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

// Stock movement routes for a product
router.post('/:id/movements', stockController.createMovement);
router.get('/:id/movements', stockController.getMovements);

module.exports = router;
