const express = require('express');
const masterController = require('../controllers/masterController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/crops', masterController.listCrops);
router.post('/crops', masterController.createCrop);
router.put('/crops/:id', masterController.updateCrop);

router.get('/seasons', masterController.listSeasons);
router.post('/seasons', masterController.createSeason);
router.put('/seasons/:id', masterController.updateSeason);

router.get('/warehouses', masterController.listWarehouses);
router.post('/warehouses', masterController.createWarehouse);

router.get('/buyers', masterController.listBuyers);
router.post('/buyers', masterController.createBuyer);

router.get('/mandis', masterController.listMandis);
router.post('/mandis', masterController.createMandi);

router.get('/settings', masterController.getSettings);
router.put('/settings', authorize('owner'), masterController.updateSettings);

router.get('/users', authorize('owner'), masterController.listUsers);
router.post('/users', authorize('owner'), masterController.createEmployee);
router.put('/users/:id', authorize('owner'), masterController.updateUser);

module.exports = router;
