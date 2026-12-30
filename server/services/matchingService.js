const Fuse = require('fuse.js');
const Item = require('../models/Item');
const Match = require('../models/Match');
const { createNotification } = require('./notificationService');

const WEIGHTS = {
  category: 25,
  itemName: 20,
  color: 15,
  locationProximity: 20,
  dateProximity: 10,
  descriptionSimilarity: 10,
};

const normalizeText = (str = '') =>
  String(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const tokenize = (str = '') => {
  const stopWords = new Set(['the', 'a', 'an', 'in', 'on', 'at', 'with', 'and', 'or', 'for', 'of', 'my', 'is', 'was']);
  return normalizeText(str)
    .split(' ')
    .filter((w) => w.length > 1 && !stopWords.has(w));
};

const tokenJaccard = (a = '', b = '') => {
  const setA = new Set(tokenize(a));
  const setB = new Set(tokenize(b));
  if (setA.size === 0 && setB.size === 0) return 0;
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
};

const fuseScore = (queryText, targetText) => {
  const q = normalizeText(queryText);
  const t = normalizeText(targetText);
  if (!q || !t) return 0;
  if (q === t) return 1;

  const fuse = new Fuse([{ text: t }], {
    keys: ['text'],
    includeScore: true,
    threshold: 0.8,
    ignoreLocation: true,
  });
  const res = fuse.search(q);
  if (res.length > 0 && typeof res[0].score === 'number') {
    return Math.max(0, 1 - res[0].score);
  }
  return 0;
};

const haversineKm = (lat1, lon1, lat2, lon2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const colorGroups = [
  ['black', 'charcoal', 'dark', 'ebony', 'jet'],
  ['white', 'ivory', 'cream', 'off-white', 'silver'],
  ['blue', 'navy', 'teal', 'cyan', 'sky'],
  ['red', 'maroon', 'crimson', 'burgundy', 'rose'],
  ['green', 'olive', 'mint', 'emerald', 'lime'],
  ['brown', 'tan', 'beige', 'khaki', 'camel', 'leather'],
  ['gray', 'grey', 'slate', 'ash'],
  ['gold', 'yellow', 'amber', 'mustard'],
  ['purple', 'violet', 'lavender', 'indigo'],
  ['pink', 'magenta', 'coral', 'peach'],
  ['orange', 'rust', 'copper'],
];

const computeColorSimilarity = (c1 = '', c2 = '') => {
  const a = normalizeText(c1);
  const b = normalizeText(c2);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.9;
  for (const group of colorGroups) {
    const inA = group.some((word) => a.includes(word));
    const inB = group.some((word) => b.includes(word));
    if (inA && inB) return 0.75;
  }
  return 0;
};

const computeLocationSimilarity = (itemA, itemB) => {
  const cityA = normalizeText(itemA.city);
  const cityB = normalizeText(itemB.city);
  const areaA = normalizeText(itemA.area);
  const areaB = normalizeText(itemB.area);

  let textScore = 0;
  if (cityA && cityB && cityA === cityB) {
    textScore = 0.65;
    if (areaA && areaB) {
      if (areaA === areaB) textScore = 1.0;
      else if (areaA.includes(areaB) || areaB.includes(areaA)) textScore = 0.9;
      else textScore = Math.max(textScore, 0.65 + 0.35 * tokenJaccard(areaA, areaB));
    }
  } else if (cityA && cityB && (cityA.includes(cityB) || cityB.includes(cityA))) {
    textScore = 0.5;
  }

  const latA = itemA.approximateLocation?.lat;
  const lngA = itemA.approximateLocation?.lng;
  const latB = itemB.approximateLocation?.lat;
  const lngB = itemB.approximateLocation?.lng;

  if (
    typeof latA === 'number' &&
    typeof lngA === 'number' &&
    typeof latB === 'number' &&
    typeof lngB === 'number'
  ) {
    const dist = haversineKm(latA, lngA, latB, lngB);
    let geoScore = 0;
    if (dist <= 1) geoScore = 1.0;
    else if (dist <= 3) geoScore = 0.9;
    else if (dist <= 8) geoScore = 0.75;
    else if (dist <= 20) geoScore = 0.5;
    else if (dist <= 50) geoScore = 0.25;
    return { score: Math.max(textScore, geoScore), distanceKm: Math.round(dist * 10) / 10 };
  }

  return { score: textScore, distanceKm: null };
};

const computeDateSimilarity = (dateA, dateB) => {
  if (!dateA || !dateB) return 0;
  const diffDays = Math.abs(new Date(dateA) - new Date(dateB)) / (1000 * 60 * 60 * 24);
  if (diffDays <= 1) return 1.0;
  if (diffDays <= 3) return 0.85;
  if (diffDays <= 7) return 0.65;
  if (diffDays <= 14) return 0.4;
  if (diffDays <= 30) return 0.2;
  return 0.05;
};

const classifyScore = (score) => {
  if (score >= 85) return 'Strong Match';
  if (score >= 65) return 'Possible Match';
  if (score >= 40) return 'Weak Match';
  return null;
};

const calculateMatchDetails = (lostItem, foundItem) => {
  const categoryRatio = lostItem.category === foundItem.category ? 1 : 0;

  const nameFuse = fuseScore(lostItem.title, foundItem.title);
  const nameJaccard = tokenJaccard(lostItem.title, foundItem.title);
  const nameRatio = Math.min(1, nameFuse * 0.55 + nameJaccard * 0.45);

  const colorRatio = computeColorSimilarity(lostItem.color, foundItem.color);
  const { score: locRatio, distanceKm } = computeLocationSimilarity(lostItem, foundItem);
  const dateRatio = computeDateSimilarity(lostItem.date, foundItem.date);

  const descFuse = fuseScore(lostItem.description, foundItem.description);
  const descJaccard = tokenJaccard(lostItem.description, foundItem.description);
  const descRatio = Math.min(1, descFuse * 0.45 + descJaccard * 0.55);

  const breakdown = {
    category: Math.round(categoryRatio * WEIGHTS.category),
    itemName: Math.round(nameRatio * WEIGHTS.itemName),
    color: Math.round(colorRatio * WEIGHTS.color),
    locationProximity: Math.round(locRatio * WEIGHTS.locationProximity),
    dateProximity: Math.round(dateRatio * WEIGHTS.dateProximity),
    descriptionSimilarity: Math.round(descRatio * WEIGHTS.descriptionSimilarity),
  };

  const score = Math.min(
    100,
    breakdown.category +
      breakdown.itemName +
      breakdown.color +
      breakdown.locationProximity +
      breakdown.dateProximity +
      breakdown.descriptionSimilarity
  );

  const matchedAttributes = [];
  const differences = [];

  if (categoryRatio === 1) {
    matchedAttributes.push(`Same category (${lostItem.category})`);
  } else {
    differences.push(`Different categories (${lostItem.category} vs ${foundItem.category})`);
  }

  if (nameRatio >= 0.55) {
    matchedAttributes.push('Similar item name');
  } else {
    differences.push(`Item names differ ("${lostItem.title}" vs "${foundItem.title}")`);
  }

  if (colorRatio >= 0.75) {
    matchedAttributes.push(`Matching color (${lostItem.color} / ${foundItem.color})`);
  } else {
    differences.push(`Color differs (${lostItem.color} vs ${foundItem.color})`);
  }

  if (locRatio >= 0.65) {
    matchedAttributes.push(
      distanceKm !== null
        ? `Nearby location (~${distanceKm} km apart)`
        : `Same city/area (${lostItem.city})`
    );
  } else {
    differences.push(`Different locations (${lostItem.city} vs ${foundItem.city})`);
  }

  if (dateRatio >= 0.65) {
    matchedAttributes.push('Reported within a close timeframe');
  } else {
    differences.push('Reported dates are further apart');
  }

  if (descRatio >= 0.4) {
    matchedAttributes.push('Matching description keywords');
  }

  return {
    score,
    classification: classifyScore(score),
    breakdown,
    matchedAttributes,
    differences,
  };
};

const runMatchingForItem = async (newItem) => {
  if (!newItem || newItem.status === 'returned' || newItem.status === 'removed') {
    return [];
  }

  const oppositeType = newItem.type === 'lost' ? 'found' : 'lost';
  const candidates = await Item.find({
    type: oppositeType,
    status: { $in: ['active', 'matched'] },
    reporter: { $ne: newItem.reporter },
  });

  const createdOrUpdatedMatches = [];

  for (const candidate of candidates) {
    const lostItem = newItem.type === 'lost' ? newItem : candidate;
    const foundItem = newItem.type === 'found' ? newItem : candidate;

    const details = calculateMatchDetails(lostItem, foundItem);
    if (!details.classification || details.score < 40) {
      continue;
    }

    const existing = await Match.findOne({ lostItem: lostItem._id, foundItem: foundItem._id });
    const matchDoc = await Match.findOneAndUpdate(
      { lostItem: lostItem._id, foundItem: foundItem._id },
      {
        lostItem: lostItem._id,
        foundItem: foundItem._id,
        score: details.score,
        classification: details.classification,
        breakdown: details.breakdown,
        matchedAttributes: details.matchedAttributes,
        differences: details.differences,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    createdOrUpdatedMatches.push(matchDoc);

    if (!existing) {
      await createNotification({
        recipient: lostItem.reporter,
        type: 'match',
        title: `${details.classification} (${details.score}%) Found`,
        message: `A found "${foundItem.title}" in ${foundItem.area}, ${foundItem.city} matches your lost "${lostItem.title}".`,
        link: '/matches',
      });

      await createNotification({
        recipient: foundItem.reporter,
        type: 'match',
        title: `Potential Owner Match (${details.score}%)`,
        message: `Your found "${foundItem.title}" may match a lost "${lostItem.title}" reported in ${lostItem.city}.`,
        link: '/matches',
      });
    }
  }

  return createdOrUpdatedMatches;
};

const findDuplicateReports = async (payload, currentUserId) => {
  const { type, title, category, description, city, area, date } = payload;
  if (!type || !title) return [];

  const existingItems = await Item.find({
    type,
    status: { $in: ['active', 'matched'] },
  })
    .populate('reporter', 'name')
    .limit(100);

  const candidateDummy = {
    title: title || '',
    category: category || '',
    description: description || '',
    color: payload.color || '',
    city: city || '',
    area: area || '',
    date: date || new Date(),
  };

  const duplicates = [];
  for (const item of existingItems) {
    const details = calculateMatchDetails(candidateDummy, item);
    if (details.score >= 55) {
      duplicates.push({
        _id: item._id,
        title: item.title,
        category: item.category,
        city: item.city,
        area: item.area,
        date: item.date,
        imageUrl: item.imageUrl,
        isOwnReport: String(item.reporter?._id || item.reporter) === String(currentUserId),
        similarityScore: details.score,
      });
    }
  }

  return duplicates.sort((a, b) => b.similarityScore - a.similarityScore).slice(0, 5);
};

module.exports = {
  WEIGHTS,
  haversineKm,
  calculateMatchDetails,
  runMatchingForItem,
  findDuplicateReports,
};
