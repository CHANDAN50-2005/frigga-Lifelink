const { ITEM_CATEGORIES } = require('../models/Item');

const KNOWN_COLORS = [
  'Black', 'White', 'Silver', 'Gray', 'Blue', 'Navy', 'Red', 'Green',
  'Brown', 'Tan', 'Gold', 'Yellow', 'Purple', 'Pink', 'Orange', 'Teal',
];

const KNOWN_BRANDS = [
  'Apple', 'Samsung', 'Sony', 'Bose', 'Dell', 'HP', 'Lenovo', 'Asus',
  'OnePlus', 'Nike', 'Adidas', 'Puma', 'Fossil', 'Casio', 'Titan',
  'Ray-Ban', 'Samsonite', 'American Tourister', 'JBL', 'Logitech',
];

const CATEGORY_KEYWORDS = {
  Electronics: ['phone', 'iphone', 'laptop', 'macbook', 'headphone', 'earbud', 'airpod', 'charger', 'tablet', 'ipad', 'camera', 'speaker', 'kindle', 'powerbank', 'mouse'],
  'Documents & IDs': ['passport', 'id', 'license', 'aadhaar', 'pan', 'card', 'certificate', 'ticket', 'boarding'],
  'Wallets & Bags': ['wallet', 'purse', 'backpack', 'bag', 'handbag', 'luggage', 'suitcase', 'pouch', 'tote'],
  Keys: ['key', 'keys', 'keychain', 'fob', 'car key', 'bike key'],
  'Jewelry & Watches': ['watch', 'ring', 'necklace', 'bracelet', 'earring', 'chain', 'gold', 'pendant'],
  'Clothing & Accessories': ['jacket', 'hoodie', 'coat', 'glasses', 'sunglasses', 'scarf', 'cap', 'hat', 'umbrella', 'shoe'],
  Pets: ['dog', 'cat', 'puppy', 'kitten', 'collar', 'pet'],
  'Books & Stationery': ['book', 'notebook', 'diary', 'pen', 'textbook', 'folder'],
  'Sports & Gear': ['helmet', 'bat', 'racket', 'ball', 'bottle', 'gym', 'bicycle'],
};

const VERIFICATION_PROMPTS = {
  Electronics: 'What is the lock screen wallpaper, engraving, or unique sticker/scratch on the device or case?',
  'Documents & IDs': 'What are the last 4 digits of the ID or the exact date of birth / issuing city on the document?',
  'Wallets & Bags': 'Name two specific cards, photos, or unique items kept inside the wallet or bag.',
  Keys: 'Describe the exact keychain charm, tag color, or number of keys on the ring.',
  'Jewelry & Watches': 'Describe any inner engraving, clasp mark, or dial/stone detail.',
  'Clothing & Accessories': 'What is the size label, brand tag detail, or unique mark on the item?',
  Pets: 'What is the pet’s name it responds to, collar tag text, or a unique fur marking?',
  'Books & Stationery': 'Describe any handwritten name, bookmark, or highlighted page inside.',
  'Sports & Gear': 'Describe any custom grip tape, sticker, or scuff mark on the gear.',
  Other: 'Describe a unique mark, sticker, or hidden detail inside/on this item.',
};

const localNlpAssist = (rawText = '', type = 'lost') => {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  let detectedCategory = 'Other';
  let bestHits = 0;
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const hits = keywords.filter((kw) => lower.includes(kw)).length;
    if (hits > bestHits) {
      bestHits = hits;
      detectedCategory = cat;
    }
  }

  const detectedColor =
    KNOWN_COLORS.find((c) => new RegExp(`\\b${c.toLowerCase()}\\b`).test(lower)) || '';

  const detectedBrand =
    KNOWN_BRANDS.find((b) => lower.includes(b.toLowerCase())) || '';

  const firstSentence = text.split(/[.!?\n]/)[0]?.trim() || text;
  const suggestedTitle =
    firstSentence.length > 60 ? `${firstSentence.slice(0, 57)}...` : firstSentence;

  const cleanedDescription =
    text.charAt(0).toUpperCase() + text.slice(1) + (text.endsWith('.') ? '' : '.');

  return {
    title: suggestedTitle,
    category: ITEM_CATEGORIES.includes(detectedCategory) ? detectedCategory : 'Other',
    color: detectedColor,
    brand: detectedBrand,
    description: cleanedDescription,
    verificationQuestion:
      type === 'found'
        ? VERIFICATION_PROMPTS[detectedCategory] || VERIFICATION_PROMPTS.Other
        : '',
    source: 'local-nlp',
  };
};

const assistReport = async ({ text, type = 'lost' }) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && text && text.trim().length >= 8) {
    try {
      const prompt = `Extract structured lost-and-found item fields from this note: "${text}".
Return ONLY valid JSON with keys: title (short item name), category (one of: ${ITEM_CATEGORIES.join(', ')}), color, brand, description (polished 1-2 sentences), verificationQuestion (if type is "${type}" === "found", ask a private identifying question, else "").`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (res.ok) {
        const json = await res.json();
        const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            title: parsed.title || '',
            category: ITEM_CATEGORIES.includes(parsed.category) ? parsed.category : 'Other',
            color: parsed.color || '',
            brand: parsed.brand || '',
            description: parsed.description || text,
            verificationQuestion: parsed.verificationQuestion || '',
            source: 'gemini-ai',
          };
        }
      }
    } catch {
      // Fall back to deterministic local NLP
    }
  }

  return localNlpAssist(text, type);
};

const computeClaimConfidenceHint = (claim, item) => {
  const answerText = `${claim.verificationAnswer || ''} ${claim.proofDetails || ''}`.toLowerCase();
  const itemText = `${item?.title || ''} ${item?.description || ''} ${item?.brand || ''} ${item?.color || ''}`.toLowerCase();

  const stopWords = new Set(['the', 'and', 'with', 'this', 'that', 'have', 'from', 'inside', 'item', 'there', 'was']);
  const itemTokens = [...new Set(itemText.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !stopWords.has(w)))];

  const matchedTerms = itemTokens.filter((t) => answerText.includes(t));
  const detailLength = (claim.verificationAnswer || '').trim().length;

  let level = 'Needs Closer Review';
  if (matchedTerms.length >= 2 || (matchedTerms.length >= 1 && detailLength >= 35)) {
    level = 'High Alignment';
  } else if (matchedTerms.length === 1 || detailLength >= 25) {
    level = 'Moderate Alignment';
  }

  return { level, matchedTerms: matchedTerms.slice(0, 5) };
};

module.exports = { assistReport, computeClaimConfidenceHint };
