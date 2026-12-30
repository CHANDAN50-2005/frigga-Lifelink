const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Item = require('../models/Item');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

const startOrGetConversation = asyncHandler(async (req, res) => {
  const { itemId, recipientId, claimId } = req.body;
  if (!itemId || !recipientId) {
    throw new ApiError(400, 'Item ID and recipient ID are required.');
  }

  if (String(recipientId) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot start a conversation with yourself.');
  }

  const item = await Item.findById(itemId);
  if (!item) throw new ApiError(404, 'Item not found.');

  let conversation = await Conversation.findOne({
    item: itemId,
    participants: { $all: [req.user._id, recipientId] },
  })
    .populate('participants', 'name city area role')
    .populate('item', 'title imageUrl type status');

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, recipientId],
      item: itemId,
      claim: claimId || null,
      lastMessage: '',
      lastMessageAt: new Date(),
    });
    conversation = await Conversation.findById(conversation._id)
      .populate('participants', 'name city area role')
      .populate('item', 'title imageUrl type status');
  }

  sendResponse(res, 200, { conversation }, 'Conversation ready');
});

const getMyConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate('participants', 'name city area role')
    .populate('item', 'title imageUrl type status')
    .sort({ lastMessageAt: -1 })
    .lean();

  const convIds = conversations.map((c) => c._id);
  const unreadAgg = await Message.aggregate([
    {
      $match: {
        conversation: { $in: convIds },
        sender: { $ne: req.user._id },
        readBy: { $ne: req.user._id },
      },
    },
    { $group: { _id: '$conversation', count: { $sum: 1 } } },
  ]);

  const unreadMap = {};
  unreadAgg.forEach((u) => {
    unreadMap[String(u._id)] = u.count;
  });

  const enriched = conversations.map((c) => ({
    ...c,
    unreadCount: unreadMap[String(c._id)] || 0,
  }));

  sendResponse(res, 200, { conversations: enriched }, 'Conversations fetched');
});

const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.conversationId);
  if (!conversation) throw new ApiError(404, 'Conversation not found.');

  const isParticipant = conversation.participants.some(
    (p) => String(p) === String(req.user._id)
  );
  if (!isParticipant) {
    throw new ApiError(403, 'You are not a participant in this conversation.');
  }

  await Message.updateMany(
    { conversation: conversation._id, readBy: { $ne: req.user._id } },
    { $addToSet: { readBy: req.user._id } }
  );

  const messages = await Message.find({ conversation: conversation._id })
    .populate('sender', 'name')
    .sort({ createdAt: 1 });

  sendResponse(res, 200, { messages }, 'Messages fetched');
});

const sendMessage = asyncHandler(async (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) {
    throw new ApiError(400, 'Message content cannot be empty.');
  }

  const conversation = await Conversation.findById(req.params.conversationId).populate(
    'item',
    'title'
  );
  if (!conversation) throw new ApiError(404, 'Conversation not found.');

  const isParticipant = conversation.participants.some(
    (p) => String(p) === String(req.user._id)
  );
  if (!isParticipant) {
    throw new ApiError(403, 'You are not a participant in this conversation.');
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    content: content.trim(),
    readBy: [req.user._id],
  });

  conversation.lastMessage = content.trim().slice(0, 120);
  conversation.lastMessageAt = new Date();
  conversation.lastMessageSender = req.user._id;
  await conversation.save();

  const recipientId = conversation.participants.find(
    (p) => String(p) !== String(req.user._id)
  );

  await createNotification({
    recipient: recipientId,
    type: 'message',
    title: `New message from ${req.user.name}`,
    message: `Regarding "${conversation.item?.title || 'item'}": ${content.trim().slice(0, 70)}`,
    link: `/messages?conversation=${conversation._id}`,
  });

  const populated = await Message.findById(message._id).populate('sender', 'name');
  sendResponse(res, 201, { message: populated }, 'Message sent');
});

module.exports = {
  startOrGetConversation,
  getMyConversations,
  getMessages,
  sendMessage,
};
