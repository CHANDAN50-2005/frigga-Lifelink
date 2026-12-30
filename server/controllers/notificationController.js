const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getMyNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false,
  });

  sendResponse(res, 200, { notifications, unreadCount }, 'Notifications fetched');
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!notification) throw new ApiError(404, 'Notification not found.');
  sendResponse(res, 200, { notification }, 'Notification marked as read');
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );
  sendResponse(res, 200, null, 'All notifications marked as read');
});

module.exports = { getMyNotifications, markAsRead, markAllAsRead };
