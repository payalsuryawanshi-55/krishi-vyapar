const express = require('express');
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/dashboard', reportController.getDashboardSummary);
router.get('/purchases/:id/pdf', reportController.downloadPurchasePdf);
router.get('/purchases/excel', reportController.exportPurchasesExcel);

module.exports = router;
