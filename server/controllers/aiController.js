const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { assistReport } = require('../services/aiAssistantService');

const assistItemReport = asyncHandler(async (req, res) => {
  const { text, type } = req.body;
  if (!text || text.trim().length < 5) {
    throw new ApiError(400, 'Please enter a short description (at least 5 characters) for AI Assist.');
  }

  const suggestion = await assistReport({ text, type });
  sendResponse(res, 200, { suggestion }, 'AI report suggestion generated');
});

module.exports = { assistItemReport };
