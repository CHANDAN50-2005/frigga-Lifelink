const Notification = require('../models/Notification');

const createNotification = async ({ recipient, type, title, message, link = '/dashboard' }) => {
  if (!recipient) return null;
  try {
    return await Notification.create({
      recipient,
      type,
      title,
      message,
      link,
    });
  } catch (err) {
    console.error('Notification creation error:', err.message);
    return null;
  }
};

module.exports = { createNotification };
