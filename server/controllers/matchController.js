const Match = require('../models/Match');
const Item = require('../models/Item');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { runMatchingForItem } = require('../services/matchingService');

const getMyMatches = asyncHandler(async (req, res) => {
  const { classification, search, minScore = 40, sort = 'score_desc' } = req.query;

  const userItems = await Item.find({
    reporter: req.user._id,
    status: { $ne: 'removed' },
  }).select('_id');

  const userItemIds = userItems.map((i) => i._id);
  if (userItemIds.length === 0) {
    return sendResponse(res, 200, { matches: [] }, 'No matches found');
  }

  const filter = {
    $or: [{ lostItem: { $in: userItemIds } }, { foundItem: { $in: userItemIds } }],
    score: { $gte: Number(minScore) || 40 },
    dismissedBy: { $ne: req.user._id },
  };

  if (classification && classification !== 'All') {
    filter.classification = classification;
  }

  const sortMap = {
    score_desc: { score: -1, createdAt: -1 },
    score_asc: { score: 1 },
    newest: { createdAt: -1 },
  };

  let matches = await Match.find(filter)
    .populate({
      path: 'lostItem',
      populate: { path: 'reporter', select: 'name city area' },
    })
    .populate({
      path: 'foundItem',
      populate: { path: 'reporter', select: 'name city area' },
    })
    .sort(sortMap[sort] || sortMap.score_desc);

  matches = matches.filter((m) => m.lostItem && m.foundItem);

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    matches = matches.filter(
      (m) =>
        m.lostItem.title.toLowerCase().includes(q) ||
        m.foundItem.title.toLowerCase().includes(q) ||
        m.lostItem.city.toLowerCase().includes(q) ||
        m.foundItem.city.toLowerCase().includes(q)
    );
  }

  sendResponse(res, 200, { matches }, 'Potential matches fetched');
});

const dismissMatch = asyncHandler(async (req, res) => {
  const match = await Match.findById(req.params.id);
  if (!match) throw new ApiError(404, 'Match not found.');

  if (!match.dismissedBy.some((id) => String(id) === String(req.user._id))) {
    match.dismissedBy.push(req.user._id);
    await match.save();
  }

  sendResponse(res, 200, null, 'Match dismissed');
});

const recalculateMatches = asyncHandler(async (req, res) => {
  const userItems = await Item.find({
    reporter: req.user._id,
    status: { $in: ['active', 'matched'] },
  });

  let totalProcessed = 0;
  for (const item of userItems) {
    const resMatches = await runMatchingForItem(item);
    totalProcessed += resMatches.length;
  }

  sendResponse(res, 200, { totalProcessed }, 'Matches recalculated');
});

module.exports = { getMyMatches, dismissMatch, recalculateMatches };
