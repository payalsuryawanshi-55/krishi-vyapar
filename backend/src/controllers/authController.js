const ApiResponse = require('../utils/ApiResponse');
const authService = require('../services/authService');

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(new ApiResponse(201, result, 'Account created successfully'));
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.status(200).json(new ApiResponse(200, result, 'Login successful'));
  } catch (error) {
    next(error);
  }
};

const logout = async (_req, res) => {
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
};

const getMe = async (req, res) => {
  res
    .status(200)
    .json(new ApiResponse(200, { user: authService.formatUser(req.user) }, 'Current user'));
};

const changePassword = async (req, res, next) => {
  try {
    await authService.changePassword(req.user._id, req.body);
    res.status(200).json(new ApiResponse(200, null, 'Password updated successfully'));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  changePassword,
};
