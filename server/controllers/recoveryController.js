const Recovery = require('../models/Recovery');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

const getMyRecoveries = asyncHandler(async (req, res) => {
  const recoveries = await Recovery.find({
    $or: [{ finder: req.user._id }, { owner: req.user._id }],
  })
    .populate('item', 'title category color city area imageUrl status')
    .populate('finder', 'name city area')
    .populate('owner', 'name city area')
    .sort({ updatedAt: -1 });

  sendResponse(res, 200, { recoveries }, 'Recoveries fetched');
});

const confirmRecoveryStep = asyncHandler(async (req, res) => {
  const { meetupNote } = req.body;
  const recovery = await Recovery.findById(req.params.id).populate('item', 'title');
  if (!recovery) throw new ApiError(404, 'Recovery record not found.');

  const isFinder = String(recovery.finder) === String(req.user._id);
  const isOwner = String(recovery.owner) === String(req.user._id);

  if (!isFinder && !isOwner) {
    throw new ApiError(403, 'You are not authorized to confirm this recovery.');
  }

  if (meetupNote !== undefined) {
    recovery.meetupNote = meetupNote;
  }

  if (isFinder) {
    recovery.finderConfirmed = true;
    recovery.finderConfirmedAt = new Date();
  }

  if (isOwner) {
    recovery.ownerConfirmed = true;
    recovery.ownerConfirmedAt = new Date();
  }

  const otherParty = isFinder ? recovery.owner : recovery.finder;

  if (recovery.finderConfirmed && recovery.ownerConfirmed) {
    recovery.status = 'Completed';
    recovery.completedAt = new Date();
    await Item.findByIdAndUpdate(recovery.item._id, { status: 'returned' });
    await Claim.findByIdAndUpdate(recovery.claim, { status: 'Completed' });

    await createNotification({
      recipient: otherParty,
      type: 'recovery',
      title: 'Item Recovery Completed!',
      message: `"${recovery.item.title}" has been confirmed as Returned by both parties.`,
      link: '/claims',
    });
  } else {
    await createNotification({
      recipient: otherParty,
      type: 'recovery',
      title: 'Handover Confirmation Pending Yours',
      message: `${req.user.name} confirmed handover for "${recovery.item.title}". Please confirm on your side to complete recovery.`,
      link: '/claims',
    });
  }

  await recovery.save();
  sendResponse(res, 200, { recovery }, 'Recovery confirmation updated');
});

module.exports = { getMyRecoveries, confirmRecoveryStep };
