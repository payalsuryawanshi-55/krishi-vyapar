const Farmer = require('../models/Farmer');
const FarmerLedger = require('../models/FarmerLedger');
const Purchase = require('../models/Purchase');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { generateSequenceId } = require('../utils/idGenerator');
const { buildDateRangeQuery } = require('../utils/dateFilter');

const listFarmers = async (req, res, next) => {
  try {
    const { search = '', village = '', district = '', isActive, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { farmerId: { $regex: search, $options: 'i' } },
        { village: { $regex: search, $options: 'i' } },
      ];
    }
    if (village) query.village = { $regex: village, $options: 'i' };
    if (district) query.district = { $regex: district, $options: 'i' };
    if (isActive !== undefined && isActive !== '') query.isActive = isActive === 'true';

    const skip = (Number(page) - 1) * Number(limit);
    const [farmers, total] = await Promise.all([
      Farmer.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      Farmer.countDocuments(query),
    ]);

    res.status(200).json(
      new ApiResponse(200, {
        farmers,
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
      })
    );
  } catch (error) {
    next(error);
  }
};

const createFarmer = async (req, res, next) => {
  try {
    const farmerId = await generateSequenceId(Farmer, 'farmerId', 'FRM');
    const farmer = await Farmer.create({ ...req.body, farmerId });
    res.status(201).json(new ApiResponse(201, { farmer }, 'Farmer registered successfully'));
  } catch (error) {
    next(error);
  }
};

const getFarmerById = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.params.id).lean();
    if (!farmer) return next(new ApiError(404, 'Farmer not found'));
    res.status(200).json(new ApiResponse(200, { farmer }));
  } catch (error) {
    next(error);
  }
};

const updateFarmer = async (req, res, next) => {
  try {
    const { farmerId: _ignore, advanceBalancePaise: _a, payableBalancePaise: _p, ...updates } = req.body;
    const farmer = await Farmer.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!farmer) return next(new ApiError(404, 'Farmer not found'));
    res.status(200).json(new ApiResponse(200, { farmer }, 'Farmer updated successfully'));
  } catch (error) {
    next(error);
  }
};

const getFarmerLedger = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.params.id).lean();
    if (!farmer) return next(new ApiError(404, 'Farmer not found'));

    const { startDate, endDate, financialYear, seasonId } = req.query;
    const query = { farmer: farmer._id };
    const dateRange = buildDateRangeQuery({ startDate, endDate, financialYear });
    if (dateRange) query.date = dateRange;
    if (seasonId) {
      const seasonPurchases = await Purchase.find({ farmer: farmer._id, season: seasonId }, { _id: 1 }).lean();
      query.referenceId = { $in: seasonPurchases.map((p) => p._id) };
    }

    const entries = await FarmerLedger.find(query).sort({ date: 1, createdAt: 1 }).lean();
    res.status(200).json(new ApiResponse(200, { farmer, entries }));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listFarmers,
  createFarmer,
  getFarmerById,
  updateFarmer,
  getFarmerLedger,
};
