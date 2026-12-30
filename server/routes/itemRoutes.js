const express = require('express');
const {
  checkDuplicates,
  createItem,
  getItems,
  getMyItems,
  getItemById,
  updateItem,
  deleteItem,
  flagItem,
} = require('../controllers/itemController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { uploadItemImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getItems);
router.get('/my-reports', protect, getMyItems);
router.post('/check-duplicates', protect, checkDuplicates);
router.post('/', protect, uploadItemImage.single('image'), createItem);
router.get('/:id', optionalAuth, getItemById);
router.put('/:id', protect, uploadItemImage.single('image'), updateItem);
router.delete('/:id', protect, deleteItem);
router.post('/:id/flag', protect, flagItem);

module.exports = router;
