const express = require('express');
const { assistItemReport } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/assist-report', protect, assistItemReport);

module.exports = router;
