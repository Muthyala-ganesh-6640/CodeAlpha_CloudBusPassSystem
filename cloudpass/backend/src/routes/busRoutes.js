const express = require('express');
const router = express.Router();
const { searchBuses, getAllBuses, getBus, createBus, updateBus, deleteBus, getRoutes } = require('../controllers/busController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/search', searchBuses);
router.get('/routes', getRoutes);
router.get('/', protect, adminOnly, getAllBuses);
router.get('/:id', getBus);
router.post('/', protect, adminOnly, createBus);
router.put('/:id', protect, adminOnly, updateBus);
router.delete('/:id', protect, adminOnly, deleteBus);

module.exports = router;
