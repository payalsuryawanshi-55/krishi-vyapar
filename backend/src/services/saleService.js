const mongoose = require('mongoose');
const Sale = require('../models/Sale');
const InventoryBatch = require('../models/InventoryBatch');
const StockMovement = require('../models/StockMovement');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { toPaise, multiplyPaise } = require('../utils/money');
const { generateSequenceId } = require('../utils/idGenerator');

const createSale = async (payload, userId) => {
  const quantitySold = Number(payload.quantitySold);
  if (!Number.isFinite(quantitySold) || quantitySold <= 0) {
    throw new ApiError(400, 'Quantity sold must be greater than zero');
  }

  const sellingRatePaise = toPaise(payload.sellingRate);
  const grossSaleAmountPaise = multiplyPaise(sellingRatePaise, quantitySold);
  const transportationChargesPaise = toPaise(payload.transportationCharges || 0);
  const loadingChargesPaise = toPaise(payload.loadingCharges || 0);
  const commissionPaise = toPaise(payload.commission || 0);
  const otherExpensesPaise = toPaise(payload.otherExpenses || 0);

  const totalSellingExpenses =
    transportationChargesPaise + loadingChargesPaise + commissionPaise + otherExpensesPaise;

  const netSaleAmountPaise = Math.max(0, grossSaleAmountPaise - totalSellingExpenses);
  const paymentReceivedPaise = toPaise(payload.paymentReceived || 0);
  const pendingReceivablePaise = Math.max(0, netSaleAmountPaise - paymentReceivedPaise);

  let paymentStatus = 'Pending';
  if (pendingReceivablePaise === 0) paymentStatus = 'Paid';
  else if (paymentReceivedPaise > 0) paymentStatus = 'Partial';

  const session = await mongoose.startSession();
  try {
    let createdSale;
    await session.withTransaction(async () => {
      const batch = await InventoryBatch.findById(payload.batchId).session(session);
      if (!batch) throw new ApiError(404, 'Inventory batch not found');

      if (batch.quantityAvailable < quantitySold) {
        throw new ApiError(
          400,
          `Insufficient stock in batch ${batch.batchCode}. Available: ${batch.quantityAvailable}`
        );
      }

      batch.quantitySold = Number((batch.quantitySold + quantitySold).toFixed(4));
      batch.quantityAvailable = Number((batch.quantityAvailable - quantitySold).toFixed(4));
      await batch.save({ session });

      const saleNumber = await generateSequenceId(Sale, 'saleNumber', 'SAL');

      const [sale] = await Sale.create(
        [
          {
            saleNumber,
            saleDate: payload.saleDate || new Date(),
            buyer: payload.buyerId,
            mandi: payload.mandiId || undefined,
            crop: batch.crop,
            season: batch.season,
            batch: batch._id,
            quantitySold,
            unit: batch.unit,
            sellingRatePaise,
            grossSaleAmountPaise,
            transportationChargesPaise,
            loadingChargesPaise,
            commissionPaise,
            otherExpensesPaise,
            netSaleAmountPaise,
            paymentReceivedPaise,
            pendingReceivablePaise,
            paymentMode: payload.paymentMode || 'Bank Transfer',
            paymentStatus,
            notes: payload.notes,
            createdBy: userId,
          },
        ],
        { session }
      );

      await StockMovement.create(
        [
          {
            batch: batch._id,
            crop: batch.crop,
            warehouse: batch.warehouse,
            movementType: 'STOCK_OUT',
            quantity: -quantitySold,
            referenceModel: 'Sale',
            referenceId: sale._id,
            notes: `Sold in ${saleNumber}`,
            createdBy: userId,
          },
        ],
        { session }
      );

      await AuditLog.create(
        [
          {
            user: userId,
            action: 'CREATE_SALE',
            entity: 'Sale',
            entityId: sale._id,
            details: { saleNumber, quantitySold, netSaleAmountPaise },
          },
        ],
        { session }
      );

      createdSale = sale;
    });

    return createdSale;
  } finally {
    await session.endSession();
  }
};

module.exports = { createSale };
