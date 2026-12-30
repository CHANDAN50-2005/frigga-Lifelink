const express = require('express');
const {
  getMyMatches,
  dismissMatch,
  recalculateMatches,
} = require('../controllers/matchController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getMyMatches);
router.post('/recalculate', recalculateMatches);
router.post('/:id/dismiss', dismissMatch);

module.exports = router;
