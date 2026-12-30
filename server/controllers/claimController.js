const Claim = require('../models/Claim');
const Item = require('../models/Item');
const Recovery = require('../models/Recovery');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');
const { computeClaimConfidenceHint } = require('../services/aiAssistantService');

const submitClaim = asyncHandler(async (req, res) => {
  const { itemId, matchId, verificationAnswer, proofDetails } = req.body;

  if (!itemId || !verificationAnswer) {
    throw new ApiError(400, 'Item ID and verification answer are required.');
  }

  const item = await Item.findById(itemId);
  if (!item || item.status === 'removed' || item.status === 'returned') {
    throw new ApiError(404, 'This item is no longer available for claims.');
  }

  if (String(item.reporter) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot submit a claim on your own report.');
  }

  const existingActiveClaim = await Claim.findOne({
    item: item._id,
    claimant: req.user._id,
    status: { $in: ['Pending', 'Under Review', 'Approved'] },
  });

  if (existingActiveClaim) {
    throw new ApiError(409, 'You already have an active claim for this item.');
  }

  const claim = await Claim.create({
    item: item._id,
    match: matchId || null,
    claimant: req.user._id,
    finder: item.reporter,
    verificationAnswer,
    proofDetails: proofDetails || '',
    status: 'Pending',
  });

  await createNotification({
    recipient: item.reporter,
    type: 'claim',
    title: 'New Ownership Claim Received',
    message: `${req.user.name} submitted a verification claim for "${item.title}".`,
    link: '/claims',
  });

  sendResponse(res, 201, { claimId: claim._id, status: claim.status }, 'Ownership claim submitted');
});

const getMyClaims = asyncHandler(async (req, res) => {
  const submitted = await Claim.find({ claimant: req.user._id })
    .select('+verificationAnswer +proofDetails')
    .populate('item', 'title category color city area date imageUrl type status')
    .populate('finder', 'name city area')
    .sort({ createdAt: -1 });

  const receivedDocs = await Claim.find({ finder: req.user._id })
    .select('+verificationAnswer +proofDetails')
    .populate('item', 'title description brand category color city area date imageUrl type status')
    .populate('claimant', 'name city area')
    .sort({ createdAt: -1 });

  const received = receivedDocs.map((doc) => {
    const obj = doc.toObject();
    obj.aiHint = computeClaimConfidenceHint(obj, obj.item);
    return obj;
  });

  sendResponse(res, 200, { submitted, received }, 'Claims fetched');
});

const updateClaimStatus = asyncHandler(async (req, res) => {
  const { status, reviewerNotes, meetupNote } = req.body;
  const allowedStatuses = ['Under Review', 'Approved', 'Rejected'];

  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, 'Invalid claim status transition.');
  }

  const claim = await Claim.findById(req.params.id).populate('item');
  if (!claim) throw new ApiError(404, 'Claim not found.');

  const isFinder = String(claim.finder) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isFinder && !isAdmin) {
    throw new ApiError(403, 'Only the item finder or an administrator can review this claim.');
  }

  if (claim.status === 'Completed') {
    throw new ApiError(400, 'Completed claims cannot be modified.');
  }

  claim.status = status;
  if (reviewerNotes !== undefined) claim.reviewerNotes = reviewerNotes;
  claim.reviewedAt = new Date();
  await claim.save();

  if (status === 'Approved') {
    await Item.findByIdAndUpdate(claim.item._id, { status: 'claimed' });
    await Recovery.findOneAndUpdate(
      { claim: claim._id },
      {
        claim: claim._id,
        item: claim.item._id,
        finder: claim.finder,
        owner: claim.claimant,
        meetupNote: meetupNote || 'Coordinate a safe public meetup via LifeLink Messages.',
        finderInitiated: true,
        status: 'Initiated',
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  await createNotification({
    recipient: claim.claimant,
    type: 'claim_update',
    title: `Claim ${status}`,
    message: `Your claim for "${claim.item?.title || 'item'}" was marked as ${status}.`,
    link: '/claims',
  });

  sendResponse(res, 200, { claim }, `Claim marked as ${status}`);
});

module.exports = { submitClaim, getMyClaims, updateClaimStatus };
