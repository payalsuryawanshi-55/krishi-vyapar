const express = require('express');
const transactionController = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/advances', transactionController.listAdvances);
router.post('/advances', transactionController.createAdvance);

router.get('/purchases', transactionController.listPurchases);
router.post('/purchases', transactionController.createPurchase);

router.get('/payments', transactionController.listPayments);
router.post('/payments', transactionController.createPayment);

router.get('/inventory', transactionController.listInventory);
router.get('/stock-movements', transactionController.listStockMovements);

router.get('/sales', transactionController.listSales);
router.post('/sales', transactionController.createSale);

router.get('/expenses', transactionController.listExpenses);
router.post('/expenses', transactionController.createExpense);

module.exports = router;
