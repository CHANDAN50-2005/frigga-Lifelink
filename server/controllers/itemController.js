const Item = require('../models/Item');
const Match = require('../models/Match');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const {
  runMatchingForItem,
  findDuplicateReports,
  haversineKm,
} = require('../services/matchingService');

const checkDuplicates = asyncHandler(async (req, res) => {
  const duplicates = await findDuplicateReports(req.body, req.user._id);
  sendResponse(res, 200, { duplicates }, 'Duplicate check complete');
});

const createItem = asyncHandler(async (req, res) => {
  const {
    type,
    title,
    category,
    description,
    color,
    brand,
    date,
    city,
    area,
    addressLabel,
    lat,
    lng,
    verificationQuestion,
  } = req.body;

  const parsedLat = lat !== undefined && lat !== '' ? Number(lat) : null;
  const parsedLng = lng !== undefined && lng !== '' ? Number(lng) : null;

  const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

  const item = await Item.create({
    reporter: req.user._id,
    type,
    title,
    category,
    description,
    color,
    brand: brand || '',
    date,
    city,
    area,
    approximateLocation: {
      addressLabel: addressLabel || `${area}, ${city}`,
      lat: Number.isFinite(parsedLat) ? parsedLat : null,
      lng: Number.isFinite(parsedLng) ? parsedLng : null,
    },
    imageUrl,
    verificationQuestion:
      verificationQuestion || 'Describe a unique mark, sticker, or hidden detail inside/on this item.',
  });

  const matches = await runMatchingForItem(item);
  if (matches.length > 0 && item.status === 'active') {
    item.status = 'matched';
    await item.save();
  }

  sendResponse(
    res,
    201,
    { item, matchesFound: matches.length },
    `${type === 'lost' ? 'Lost' : 'Found'} item reported successfully`
  );
});

const getItems = asyncHandler(async (req, res) => {
  const {
    type = 'found',
    category,
    city,
    area,
    search,
    dateFrom,
    dateTo,
    lat,
    lng,
    radiusKm,
    sort = 'newest',
  } = req.query;

  const filter = {
    status: { $in: ['active', 'matched'] },
  };

  if (type && type !== 'all') filter.type = type;
  if (category && category !== 'All') filter.category = category;
  if (city) filter.city = new RegExp(city.trim(), 'i');
  if (area) filter.area = new RegExp(area.trim(), 'i');

  if (dateFrom || dateTo) {
    filter.date = {};
    if (dateFrom) filter.date.$gte = new Date(dateFrom);
    if (dateTo) filter.date.$lte = new Date(dateTo);
  }

  if (search && search.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { brand: rx }, { color: rx }, { area: rx }];
  }

  const sortOrder = sort === 'oldest' ? { date: 1 } : { createdAt: -1 };
  let items = await Item.find(filter)
    .populate('reporter', 'name city area')
    .sort(sortOrder)
    .lean();

  const userLat = lat !== undefined && lat !== '' ? Number(lat) : null;
  const userLng = lng !== undefined && lng !== '' ? Number(lng) : null;
  const maxRadius = radiusKm !== undefined && radiusKm !== '' ? Number(radiusKm) : null;

  if (Number.isFinite(userLat) && Number.isFinite(userLng)) {
    items = items
      .map((item) => {
        const iLat = item.approximateLocation?.lat;
        const iLng = item.approximateLocation?.lng;
        const distanceKm =
          typeof iLat === 'number' && typeof iLng === 'number'
            ? Math.round(haversineKm(userLat, userLng, iLat, iLng) * 10) / 10
            : null;
        return { ...item, distanceKm };
      })
      .filter((item) => {
        if (Number.isFinite(maxRadius) && maxRadius > 0) {
          return item.distanceKm !== null && item.distanceKm <= maxRadius;
        }
        return true;
      });
  }

  sendResponse(res, 200, { items, total: items.length }, 'Items fetched');
});

const getMyItems = asyncHandler(async (req, res) => {
  const items = await Item.find({
    reporter: req.user._id,
    status: { $ne: 'removed' },
  })
    .select('+verificationQuestion')
    .sort({ createdAt: -1 });

  sendResponse(res, 200, { items }, 'Your reports fetched');
});

const getItemById = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id)
    .select('+verificationQuestion')
    .populate('reporter', 'name city area');

  if (!item || item.status === 'removed') {
    throw new ApiError(404, 'Item report not found.');
  }

  const isOwner = req.user && String(item.reporter._id) === String(req.user._id);
  const isAdmin = req.user && req.user.role === 'admin';

  const itemObj = item.toObject();
  // Keep verification question prompt available for claim submission on found items,
  // while never exposing private contact details (email is not populated).
  if (!isOwner && !isAdmin && itemObj.type !== 'found') {
    delete itemObj.verificationQuestion;
  }

  sendResponse(res, 200, { item: itemObj }, 'Item details fetched');
});

const updateItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item || item.status === 'removed') {
    throw new ApiError(404, 'Item report not found.');
  }

  if (String(item.reporter) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to edit this report.');
  }

  const updatable = [
    'title',
    'category',
    'description',
    'color',
    'brand',
    'date',
    'city',
    'area',
    'verificationQuestion',
  ];
  updatable.forEach((field) => {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  });

  if (req.body.addressLabel !== undefined || req.body.lat !== undefined || req.body.lng !== undefined) {
    item.approximateLocation = {
      addressLabel: req.body.addressLabel ?? item.approximateLocation?.addressLabel ?? `${item.area}, ${item.city}`,
      lat: req.body.lat !== undefined && req.body.lat !== '' ? Number(req.body.lat) : item.approximateLocation?.lat ?? null,
      lng: req.body.lng !== undefined && req.body.lng !== '' ? Number(req.body.lng) : item.approximateLocation?.lng ?? null,
    };
  }

  if (req.file) {
    item.imageUrl = `/uploads/${req.file.filename}`;
  }

  await item.save();
  await runMatchingForItem(item);

  sendResponse(res, 200, { item }, 'Item report updated');
});

const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Item report not found.');

  if (String(item.reporter) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to delete this report.');
  }

  await Match.deleteMany({ $or: [{ lostItem: item._id }, { foundItem: item._id }] });
  await item.deleteOne();

  sendResponse(res, 200, null, 'Item report deleted');
});

const flagItem = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const item = await Item.findById(req.params.id);
  if (!item || item.status === 'removed') {
    throw new ApiError(404, 'Item report not found.');
  }

  item.isFlagged = true;
  item.flagReason = reason || 'Reported by community member';
  await item.save();

  sendResponse(res, 200, null, 'Report flagged for administrator review');
});

const getPublicStats = asyncHandler(async (req, res) => {
  const [activeReports, matchesFound, itemsReturned, recentFound] = await Promise.all([
    Item.countDocuments({ status: { $in: ['active', 'matched', 'claimed'] } }),
    Match.countDocuments(),
    Item.countDocuments({ status: 'returned' }),
    Item.find({ type: 'found', status: { $in: ['active', 'matched'] } })
      .populate('reporter', 'name')
      .sort({ createdAt: -1 })
      .limit(3)
      .lean(),
  ]);

  sendResponse(
    res,
    200,
    { activeReports, matchesFound, itemsReturned, recentFound },
    'Public stats fetched'
  );
});

module.exports = {
  checkDuplicates,
  createItem,
  getItems,
  getMyItems,
  getItemById,
  updateItem,
  deleteItem,
  flagItem,
  getPublicStats,
};
