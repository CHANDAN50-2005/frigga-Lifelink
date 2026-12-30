const express = require('express');
const {
  submitClaim,
  getMyClaims,
  updateClaimStatus,
} = require('../controllers/claimController');
const { protect } = require('../middleware/authMiddleware');
const { claimLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(protect);
router.get('/', getMyClaims);
router.post('/', claimLimiter, submitClaim);
router.patch('/:id/status', updateClaimStatus);

module.exports = router;
