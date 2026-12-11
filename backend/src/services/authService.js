const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const signToken = (userId) =>
  jwt.sign({ id: userId }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  mobile: user.mobile,
  email: user.email || null,
  role: user.role,
  permissions: user.permissions,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt,
});

const register = async ({ name, mobile, password }) => {
  const existing = await User.findOne({ mobile });
  if (existing) {
    throw new ApiError(409, 'Mobile number is already registered');
  }

  const user = await User.create({
    name,
    mobile,
    passwordHash: password,
    role: 'owner',
    permissions: ['*'],
    isActive: true,
  });

  const token = signToken(user._id);
  return { token, user: formatUser(user) };
};

const login = async ({ mobile, password }) => {
  const user = await User.findOne({ mobile }).select('+passwordHash');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid mobile number or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid mobile number or password');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user._id);
  return { token, user: formatUser(user) };
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.passwordHash = newPassword;
  await user.save();
  return true;
};

module.exports = {
  register,
  login,
  changePassword,
  formatUser,
};
