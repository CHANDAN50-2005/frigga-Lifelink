const express = require('express');
const { getMyRecoveries, confirmRecoveryStep } = require('../controllers/recoveryController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getMyRecoveries);
router.patch('/:id/confirm', confirmRecoveryStep);

module.exports = router;
