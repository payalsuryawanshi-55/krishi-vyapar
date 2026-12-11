const Advance = require('../models/Advance');
const Purchase = require('../models/Purchase');
const Payment = require('../models/Payment');
const Sale = require('../models/Sale');
const Expense = require('../models/Expense');
const InventoryBatch = require('../models/InventoryBatch');
const StockMovement = require('../models/StockMovement');
const ApiResponse = require('../utils/ApiResponse');
const { toPaise } = require('../utils/money');
const { generateSequenceId } = require('../utils/idGenerator');
const { buildDateRangeQuery } = require('../utils/dateFilter');
const advanceService = require('../services/advanceService');
const purchaseService = require('../services/purchaseService');
const paymentService = require('../services/paymentService');
const saleService = require('../services/saleService');

// Advances
const listAdvances = async (req, res, next) => {
  try {
    const { farmerId, startDate, endDate, financialYear } = req.query;
    const query = {};
    if (farmerId) query.farmer = farmerId;
    const dateRange = buildDateRangeQuery({ startDate, endDate, financialYear });
    if (dateRange) query.date = dateRange;
    const advances = await Advance.find(query)
      .populate('farmer', 'farmerId name mobile village')
      .sort({ date: -1 })
      .lean();
    res.status(200).json(new ApiResponse(200, { advances }));
  } catch (e) { next(e); }
};

const createAdvance = async (req, res, next) => {
  try {
    const advance = await advanceService.createAdvance(req.body, req.user._id);
    res.status(201).json(new ApiResponse(201, { advance }, 'Advance recorded'));
  } catch (e) { next(e); }
};

// Purchases
const listPurchases = async (req, res, next) => {
  try {
    const { farmerId, seasonId, startDate, endDate, financialYear } = req.query;
    const query = {};
    if (farmerId) query.farmer = farmerId;
    if (seasonId) query.season = seasonId;
    const dateRange = buildDateRangeQuery({ startDate, endDate, financialYear });
    if (dateRange) query.purchaseDate = dateRange;
    const purchases = await Purchase.find(query)
      .populate('farmer', 'farmerId name mobile village')
      .populate('crop', 'name localName unit')
      .populate('season', 'name')
      .sort({ purchaseDate: -1 })
      .lean();
    res.status(200).json(new ApiResponse(200, { purchases }));
  } catch (e) { next(e); }
};

const createPurchase = async (req, res, next) => {
  try {
    const purchase = await purchaseService.createPurchase(req.body, req.user._id);
    res.status(201).json(new ApiResponse(201, { purchase }, 'Purchase recorded'));
  } catch (e) { next(e); }
};

// Payments
const listPayments = async (req, res, next) => {
  try {
    const { farmerId, startDate, endDate, financialYear } = req.query;
    const query = {};
    if (farmerId) query.farmer = farmerId;
    const dateRange = buildDateRangeQuery({ startDate, endDate, financialYear });
    if (dateRange) query.paymentDate = dateRange;
    const payments = await Payment.find(query)
      .populate('farmer', 'farmerId name mobile')
      .sort({ paymentDate: -1 })
      .lean();
    res.status(200).json(new ApiResponse(200, { payments }));
  } catch (e) { next(e); }
};

const createPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.createPayment(req.body, req.user._id);
    res.status(201).json(new ApiResponse(201, { payment }, 'Payment recorded'));
  } catch (e) { next(e); }
};

// Inventory
const listInventory = async (_req, res, next) => {
  try {
    const batches = await InventoryBatch.find()
      .populate('crop', 'name localName unit')
      .populate('season', 'name')
      .populate('warehouse', 'name')
      .sort({ stockDate: -1 })
      .lean();
    res.status(200).json(new ApiResponse(200, { batches }));
  } catch (e) { next(e); }
};

const listStockMovements = async (_req, res, next) => {
  try {
    const movements = await StockMovement.find()
      .populate('crop', 'name unit')
      .populate('batch', 'batchCode')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.status(200).json(new ApiResponse(200, { movements }));
  } catch (e) { next(e); }
};

// Sales
const listSales = async (req, res, next) => {
  try {
    const { seasonId, startDate, endDate, financialYear } = req.query;
    const query = {};
    if (seasonId) query.season = seasonId;
    const dateRange = buildDateRangeQuery({ startDate, endDate, financialYear });
    if (dateRange) query.saleDate = dateRange;
    const sales = await Sale.find(query)
      .populate('buyer', 'buyerId name businessName mobile')
      .populate('mandi', 'name location')
      .populate('crop', 'name unit')
      .sort({ saleDate: -1 })
      .lean();
    res.status(200).json(new ApiResponse(200, { sales }));
  } catch (e) { next(e); }
};

const createSale = async (req, res, next) => {
  try {
    const sale = await saleService.createSale(req.body, req.user._id);
    res.status(201).json(new ApiResponse(201, { sale }, 'Sale recorded'));
  } catch (e) { next(e); }
};

// Expenses
const listExpenses = async (_req, res, next) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 }).lean();
    res.status(200).json(new ApiResponse(200, { expenses }));
  } catch (e) { next(e); }
};

const createExpense = async (req, res, next) => {
  try {
    const expenseId = await generateSequenceId(Expense, 'expenseId', 'EXP');
    const expense = await Expense.create({
      ...req.body,
      expenseId,
      amountPaise: toPaise(req.body.amount),
      createdBy: req.user._id,
    });
    res.status(201).json(new ApiResponse(201, { expense }, 'Expense recorded'));
  } catch (e) { next(e); }
};

module.exports = {
  listAdvances, createAdvance,
  listPurchases, createPurchase,
  listPayments, createPayment,
  listInventory, listStockMovements,
  listSales, createSale,
  listExpenses, createExpense,
};
