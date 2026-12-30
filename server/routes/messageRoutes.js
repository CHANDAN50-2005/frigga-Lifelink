const express = require('express');
const {
  startOrGetConversation,
  getMyConversations,
  getMessages,
  sendMessage,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/conversations', getMyConversations);
router.post('/conversations', startOrGetConversation);
router.get('/conversations/:conversationId', getMessages);
router.post('/conversations/:conversationId', sendMessage);

module.exports = router;
