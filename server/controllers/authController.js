const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const sendResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  city: user.city,
  area: user.area,
  bio: user.bio,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password, city, area } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email, and password are required.');
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: 'user',
    city: city || '',
    area: area || '',
  });

  const token = signToken(user._id);
  sendResponse(res, 201, { user: sanitizeUser(user), token }, 'Registration successful');
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been suspended. Please contact support.');
  }

  const token = signToken(user._id);
  sendResponse(res, 200, { user: sanitizeUser(user), token }, 'Login successful');
});

const getMe = asyncHandler(async (req, res) => {
  sendResponse(res, 200, { user: sanitizeUser(req.user) }, 'Profile fetched');
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, city, area, bio } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (name !== undefined) user.name = name;
  if (city !== undefined) user.city = city;
  if (area !== undefined) user.area = area;
  if (bio !== undefined) user.bio = bio;

  await user.save();
  sendResponse(res, 200, { user: sanitizeUser(user) }, 'Profile updated successfully');
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current password and new password are required.');
  }
  if (newPassword.length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters.');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();
  sendResponse(res, 200, null, 'Password updated successfully');
});

module.exports = { register, login, getMe, updateProfile, changePassword };
