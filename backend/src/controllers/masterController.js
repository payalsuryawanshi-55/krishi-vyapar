const Crop = require('../models/Crop');
const Season = require('../models/Season');
const Warehouse = require('../models/Warehouse');
const Buyer = require('../models/Buyer');
const Mandi = require('../models/Mandi');
const BusinessSettings = require('../models/BusinessSettings');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { toPaise } = require('../utils/money');
const { generateSequenceId } = require('../utils/idGenerator');

// Crops
const listCrops = async (_req, res, next) => {
  try {
    const crops = await Crop.find().sort({ name: 1 }).lean();
    res.status(200).json(new ApiResponse(200, { crops }));
  } catch (e) { next(e); }
};

const createCrop = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.standardRate !== undefined) payload.standardRatePaise = toPaise(payload.standardRate);
    if (payload.defaultRateDeduction !== undefined) {
      payload.defaultRateDeductionPaise = toPaise(payload.defaultRateDeduction);
    }
    const crop = await Crop.create(payload);
    res.status(201).json(new ApiResponse(201, { crop }, 'Crop created'));
  } catch (e) { next(e); }
};

const updateCrop = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.standardRate !== undefined) payload.standardRatePaise = toPaise(payload.standardRate);
    if (payload.defaultRateDeduction !== undefined) {
      payload.defaultRateDeductionPaise = toPaise(payload.defaultRateDeduction);
    }
    const crop = await Crop.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!crop) return next(new ApiError(404, 'Crop not found'));
    res.status(200).json(new ApiResponse(200, { crop }, 'Crop updated'));
  } catch (e) { next(e); }
};

// Seasons
const listSeasons = async (_req, res, next) => {
  try {
    const seasons = await Season.find().sort({ startDate: -1 }).lean();
    res.status(200).json(new ApiResponse(200, { seasons }));
  } catch (e) { next(e); }
};

const createSeason = async (req, res, next) => {
  try {
    const season = await Season.create(req.body);
    res.status(201).json(new ApiResponse(201, { season }, 'Season created'));
  } catch (e) { next(e); }
};

const updateSeason = async (req, res, next) => {
  try {
    const season = await Season.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!season) return next(new ApiError(404, 'Season not found'));
    res.status(200).json(new ApiResponse(200, { season }, 'Season updated'));
  } catch (e) { next(e); }
};

// Warehouses
const listWarehouses = async (_req, res, next) => {
  try {
    const warehouses = await Warehouse.find().sort({ name: 1 }).lean();
    res.status(200).json(new ApiResponse(200, { warehouses }));
  } catch (e) { next(e); }
};

const createWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.create(req.body);
    res.status(201).json(new ApiResponse(201, { warehouse }, 'Warehouse created'));
  } catch (e) { next(e); }
};

// Buyers
const listBuyers = async (_req, res, next) => {
  try {
    const buyers = await Buyer.find().sort({ createdAt: -1 }).lean();
    res.status(200).json(new ApiResponse(200, { buyers }));
  } catch (e) { next(e); }
};

const createBuyer = async (req, res, next) => {
  try {
    const buyerId = await generateSequenceId(Buyer, 'buyerId', 'BUY');
    const buyer = await Buyer.create({ ...req.body, buyerId });
    res.status(201).json(new ApiResponse(201, { buyer }, 'Buyer created'));
  } catch (e) { next(e); }
};

// Mandis
const listMandis = async (_req, res, next) => {
  try {
    const mandis = await Mandi.find().sort({ name: 1 }).lean();
    res.status(200).json(new ApiResponse(200, { mandis }));
  } catch (e) { next(e); }
};

const createMandi = async (req, res, next) => {
  try {
    const mandi = await Mandi.create(req.body);
    res.status(201).json(new ApiResponse(201, { mandi }, 'Mandi created'));
  } catch (e) { next(e); }
};

// Business Settings
const getSettings = async (_req, res, next) => {
  try {
    let settings = await BusinessSettings.findOne().lean();
    if (!settings) {
      settings = await BusinessSettings.create({});
    }
    res.status(200).json(new ApiResponse(200, { settings }));
  } catch (e) { next(e); }
};

const updateSettings = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.defaultRateDeduction !== undefined) {
      payload.defaultRateDeductionPaise = toPaise(payload.defaultRateDeduction);
    }
    let settings = await BusinessSettings.findOne();
    if (!settings) {
      settings = await BusinessSettings.create(payload);
    } else {
      Object.assign(settings, payload);
      await settings.save();
    }
    res.status(200).json(new ApiResponse(200, { settings }, 'Settings updated'));
  } catch (e) { next(e); }
};

// Employees (Owner only)
const listUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).lean();
    res.status(200).json(new ApiResponse(200, { users }));
  } catch (e) { next(e); }
};

const createEmployee = async (req, res, next) => {
  try {
    const { name, mobile, password, role = 'employee', permissions = [] } = req.body;
    const assignedRole = role === 'owner' ? 'owner' : 'employee';
    const user = await User.create({
      name,
      mobile,
      passwordHash: password,
      role: assignedRole,
      permissions: assignedRole === 'owner' ? ['*'] : permissions,
    });
    res.status(201).json(
      new ApiResponse(
        201,
        {
          user: {
            id: user._id,
            name: user.name,
            mobile: user.mobile,
            role: user.role,
            permissions: user.permissions,
            isActive: user.isActive,
          },
        },
        'User created'
      )
    );
  } catch (e) { next(e); }
};

const updateUser = async (req, res, next) => {
  try {
    const { name, role, permissions, isActive } = req.body;
    const target = await User.findById(req.params.id);
    if (!target) return next(new ApiError(404, 'User not found'));

    // Prevent deactivating or demoting the last active owner
    if (target.role === 'owner' && (isActive === false || (role && role !== 'owner'))) {
      const activeOwners = await User.countDocuments({ role: 'owner', isActive: true });
      if (activeOwners <= 1) {
        return next(new ApiError(400, 'Cannot deactivate or demote the last active owner'));
      }
    }

    if (name !== undefined) target.name = name;
    if (role !== undefined) target.role = role === 'owner' ? 'owner' : 'employee';
    if (permissions !== undefined) target.permissions = permissions;
    if (isActive !== undefined) target.isActive = isActive;
    await target.save();

    res.status(200).json(
      new ApiResponse(200, {
        user: {
          id: target._id,
          name: target.name,
          mobile: target.mobile,
          role: target.role,
          permissions: target.permissions,
          isActive: target.isActive,
        },
      }, 'User updated')
    );
  } catch (e) { next(e); }
};

module.exports = {
  listCrops, createCrop, updateCrop,
  listSeasons, createSeason, updateSeason,
  listWarehouses, createWarehouse,
  listBuyers, createBuyer,
  listMandis, createMandi,
  getSettings, updateSettings,
  listUsers, createEmployee, updateUser,
};
