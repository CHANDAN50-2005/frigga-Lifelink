const User = require('../models/User');
const Item = require('../models/Item');
const Match = require('../models/Match');
const Claim = require('../models/Claim');
const Recovery = require('../models/Recovery');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getAnalytics = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    totalItems,
    lostItems,
    foundItems,
    returnedItems,
    flaggedItems,
    totalMatches,
    totalClaims,
    pendingClaims,
    completedRecoveries,
    categoryBreakdown,
    matchClassification,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Item.countDocuments({ status: { $ne: 'removed' } }),
    Item.countDocuments({ type: 'lost', status: { $ne: 'removed' } }),
    Item.countDocuments({ type: 'found', status: { $ne: 'removed' } }),
    Item.countDocuments({ status: 'returned' }),
    Item.countDocuments({ isFlagged: true, status: { $ne: 'removed' } }),
    Match.countDocuments(),
    Claim.countDocuments(),
    Claim.countDocuments({ status: { $in: ['Pending', 'Under Review'] } }),
    Recovery.countDocuments({ status: 'Completed' }),
    Item.aggregate([
      { $match: { status: { $ne: 'removed' } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Match.aggregate([
      { $group: { _id: '$classification', count: { $sum: 1 } } },
    ]),
  ]);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentItemsByDay = await Item.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo }, status: { $ne: 'removed' } } },
    {
      $group: {
        _id: {
          day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          type: '$type',
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.day': 1 } },
  ]);

  const timelineMap = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    timelineMap[key] = { date: key.slice(5), lost: 0, found: 0 };
  }
  recentItemsByDay.forEach((entry) => {
    if (timelineMap[entry._id.day]) {
      timelineMap[entry._id.day][entry._id.type] = entry.count;
    }
  });

  sendResponse(
    res,
    200,
    {
      stats: {
        totalUsers,
        activeUsers,
        totalItems,
        lostItems,
        foundItems,
        returnedItems,
        flaggedItems,
        totalMatches,
        totalClaims,
        pendingClaims,
        completedRecoveries,
        recoveryRate: totalItems > 0 ? Math.round((returnedItems / totalItems) * 100) : 0,
      },
      categoryBreakdown: categoryBreakdown.map((c) => ({ name: c._id, value: c.count })),
      matchClassification: matchClassification.map((m) => ({ name: m._id, value: m.count })),
      activityTimeline: Object.values(timelineMap),
    },
    'Admin analytics fetched'
  );
});

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  sendResponse(res, 200, { users }, 'Users fetched');
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (String(user._id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot suspend your own admin account.');
  }

  user.isActive = !user.isActive;
  await user.save();
  sendResponse(res, 200, { user }, `User ${user.isActive ? 'activated' : 'suspended'}`);
});

const getAllItems = asyncHandler(async (req, res) => {
  const { flaggedOnly } = req.query;
  const filter = flaggedOnly === 'true' ? { isFlagged: true } : {};
  const items = await Item.find(filter)
    .populate('reporter', 'name email city')
    .sort({ createdAt: -1 });
  sendResponse(res, 200, { items }, 'All items fetched');
});

const moderateItem = asyncHandler(async (req, res) => {
  const { action } = req.body; // 'remove' | 'restore' | 'clear_flag'
  const item = await Item.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Item not found.');

  if (action === 'remove') {
    item.status = 'removed';
  } else if (action === 'restore') {
    item.status = 'active';
    item.isFlagged = false;
    item.flagReason = '';
  } else if (action === 'clear_flag') {
    item.isFlagged = false;
    item.flagReason = '';
  } else {
    throw new ApiError(400, 'Invalid moderation action.');
  }

  await item.save();
  sendResponse(res, 200, { item }, `Item moderation applied: ${action}`);
});

const getAllClaims = asyncHandler(async (req, res) => {
  const claims = await Claim.find()
    .populate('item', 'title type category city status')
    .populate('claimant', 'name email')
    .populate('finder', 'name email')
    .sort({ createdAt: -1 });
  sendResponse(res, 200, { claims }, 'All claims fetched');
});

const getAllRecoveries = asyncHandler(async (req, res) => {
  const recoveries = await Recovery.find()
    .populate('item', 'title category city status')
    .populate('finder', 'name email')
    .populate('owner', 'name email')
    .sort({ updatedAt: -1 });
  sendResponse(res, 200, { recoveries }, 'All recoveries fetched');
});

module.exports = {
  getAnalytics,
  getAllUsers,
  toggleUserStatus,
  getAllItems,
  moderateItem,
  getAllClaims,
  getAllRecoveries,
};
