const express = require('express');
const {
  getAnalytics,
  getAllUsers,
  toggleUserStatus,
  getAllItems,
  moderateItem,
  getAllClaims,
  getAllRecoveries,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));
router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle', toggleUserStatus);
router.get('/items', getAllItems);
router.patch('/items/:id/moderate', moderateItem);
router.get('/claims', getAllClaims);
router.get('/recoveries', getAllRecoveries);

module.exports = router;
