const express = require('express');
const farmerController = require('../controllers/farmerController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', farmerController.listFarmers);
router.post('/', farmerController.createFarmer);
router.get('/:id', farmerController.getFarmerById);
router.put('/:id', farmerController.updateFarmer);
router.get('/:id/ledger', farmerController.getFarmerLedger);

module.exports = router;
