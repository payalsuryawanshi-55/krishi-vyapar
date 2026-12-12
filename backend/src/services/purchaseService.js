const mongoose = require('mongoose');
const Purchase = require('../models/Purchase');
const Farmer = require('../models/Farmer');
const Crop = require('../models/Crop');
const InventoryBatch = require('../models/InventoryBatch');
const StockMovement = require('../models/StockMovement');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { toPaise, multiplyPaise } = require('../utils/money');
const { generateSequenceId } = require('../utils/idGenerator');
const { appendLedgerEntry } = require('./ledgerService');

const assertFiniteNumeric = (value, fieldName) => {
  const isFiniteNumber =
    typeof value === 'number'
      ? Number.isFinite(value)
      : typeof value === 'string'
        && value.trim() !== ''
        && Number.isFinite(Number(value));

  if (!isFiniteNumber) {
    throw new ApiError(400, `${fieldName} must be a finite number`);
  }
};

/**
 * Pure calculation helper — used by both backend service and unit tests.
 */
const calculatePurchaseFigures = ({
  grossWeight,
  tareWeight = 0,
  quantityDeduction = 0,
  weightUnit = 'quintal',
  referenceRate,
  rateDeduction = 0,
  advanceAdjusted = 0,
  amountPaid = 0,
}) => {
  assertFiniteNumeric(grossWeight, 'Gross weight');
  assertFiniteNumeric(tareWeight, 'Tare weight');
  assertFiniteNumeric(quantityDeduction, 'Quantity deduction');
  assertFiniteNumeric(referenceRate, 'Reference rate');
  assertFiniteNumeric(rateDeduction, 'Rate deduction');
  assertFiniteNumeric(advanceAdjusted, 'Advance adjusted');
  assertFiniteNumeric(amountPaid, 'Amount paid');

  if (grossWeight <= 0) throw new ApiError(400, 'Gross weight must be positive');
  if (tareWeight < 0 || tareWeight >= grossWeight) {
    throw new ApiError(400, 'Tare weight must be >= 0 and less than gross weight');
  }

  const netWeight = Number((grossWeight - tareWeight).toFixed(4));
  if (quantityDeduction < 0 || quantityDeduction > netWeight) {
    throw new ApiError(400, 'Quantity deduction cannot exceed net weight');
  }

  const finalPayableQuantity = Number((netWeight - quantityDeduction).toFixed(4));

  const referenceRatePaise = toPaise(referenceRate);
  const rateDeductionPaise = toPaise(rateDeduction);
  if (rateDeductionPaise > referenceRatePaise) {
    throw new ApiError(400, 'Rate deduction cannot exceed reference rate');
  }

  const finalRatePaise = referenceRatePaise - rateDeductionPaise;
  // Rates are per quintal (100 kg); convert kg quantity to quintals when calculating amount
  const billableQuintals = weightUnit === 'kg' ? finalPayableQuantity / 100 : finalPayableQuantity;
  const grossAmountPaise = multiplyPaise(finalRatePaise, billableQuintals);

  const advanceAdjustedPaise = toPaise(advanceAdjusted);
  const amountPaidPaise = toPaise(amountPaid);

  if (advanceAdjustedPaise + amountPaidPaise > grossAmountPaise) {
    throw new ApiError(400, 'Advance adjusted + amount paid cannot exceed gross purchase amount');
  }

  const remainingPayablePaise = grossAmountPaise - advanceAdjustedPaise - amountPaidPaise;

  let paymentStatus = 'Pending';
  if (remainingPayablePaise === 0) paymentStatus = 'Paid';
  else if (advanceAdjustedPaise + amountPaidPaise > 0) paymentStatus = 'Partial';

  return {
    netWeight,
    finalPayableQuantity,
    referenceRatePaise,
    rateDeductionPaise,
    finalRatePaise,
    grossAmountPaise,
    advanceAdjustedPaise,
    amountPaidPaise,
    remainingPayablePaise,
    paymentStatus,
  };
};

const createPurchase = async (payload, userId) => {
  const calc = calculatePurchaseFigures(payload);

  const session = await mongoose.startSession();
  try {
    let createdPurchase;
    await session.withTransaction(async () => {
      const farmer = await Farmer.findById(payload.farmerId).session(session);
      if (!farmer) throw new ApiError(404, 'Farmer not found');

      const crop = await Crop.findById(payload.cropId).session(session);
      if (!crop) throw new ApiError(404, 'Crop not found');

      if (calc.advanceAdjustedPaise > farmer.advanceBalancePaise) {
        throw new ApiError(400, 'Advance adjustment exceeds farmer available advance balance');
      }

      const purchaseNumber = await generateSequenceId(Purchase, 'purchaseNumber', 'PUR');

      const [purchase] = await Purchase.create(
        [
          {
            purchaseNumber,
            purchaseDate: payload.purchaseDate || new Date(),
            farmer: farmer._id,
            crop: crop._id,
            season: payload.seasonId,
            warehouse: payload.warehouseId || undefined,
            vehicleNumber: payload.vehicleNumber,
            weightUnit: payload.weightUnit || crop.unit || 'quintal',
            grossWeight: payload.grossWeight,
            tareWeight: payload.tareWeight || 0,
            netWeight: calc.netWeight,
            quantityDeduction: payload.quantityDeduction || 0,
            finalPayableQuantity: calc.finalPayableQuantity,
            referenceRatePaise: calc.referenceRatePaise,
            rateDeductionPaise: calc.rateDeductionPaise,
            finalRatePaise: calc.finalRatePaise,
            grossAmountPaise: calc.grossAmountPaise,
            advanceAdjustedPaise: calc.advanceAdjustedPaise,
            amountPaidPaise: calc.amountPaidPaise,
            remainingPayablePaise: calc.remainingPayablePaise,
            paymentMode: payload.paymentMode || 'Cash',
            paymentStatus: calc.paymentStatus,
            notes: payload.notes,
            createdBy: userId,
          },
        ],
        { session }
      );

      // Update farmer balances
      farmer.advanceBalancePaise -= calc.advanceAdjustedPaise;
      farmer.payableBalancePaise += calc.remainingPayablePaise;
      await farmer.save({ session });

      // 1. Ledger entry for crop purchase (credit to farmer)
      await appendLedgerEntry(
        {
          farmerId: farmer._id,
          transactionId: purchaseNumber,
          transactionType: 'CROP_PURCHASE',
          date: purchase.purchaseDate,
          description: `Purchased ${calc.finalPayableQuantity} ${purchase.weightUnit} ${crop.name}`,
          debitPaise: 0,
          creditPaise: calc.grossAmountPaise,
          referenceId: purchase._id,
          createdBy: userId,
        },
        session
      );

      // 2. Ledger entry for advance adjustment (if any)
      if (calc.advanceAdjustedPaise > 0) {
        await appendLedgerEntry(
          {
            farmerId: farmer._id,
            transactionId: `${purchaseNumber}-ADV`,
            transactionType: 'ADVANCE_ADJUSTMENT',
            date: purchase.purchaseDate,
            description: `Advance adjusted against ${purchaseNumber}`,
            debitPaise: 0,
            creditPaise: 0,
            referenceId: purchase._id,
            createdBy: userId,
          },
          session
        );
      }

      // 3. Ledger entry for immediate payment (if any)
      if (calc.amountPaidPaise > 0) {
        await appendLedgerEntry(
          {
            farmerId: farmer._id,
            transactionId: `${purchaseNumber}-PAY`,
            transactionType: 'PAYMENT_MADE',
            date: purchase.purchaseDate,
            description: `Payment made for ${purchaseNumber} (${purchase.paymentMode})`,
            debitPaise: calc.amountPaidPaise,
            creditPaise: 0,
            paymentMode: purchase.paymentMode,
            referenceId: purchase._id,
            createdBy: userId,
          },
          session
        );
      }

      // 4. Create Inventory Batch & Stock Movement
      const batchCode = await generateSequenceId(InventoryBatch, 'batchCode', 'BAT');
      const [batch] = await InventoryBatch.create(
        [
          {
            batchCode,
            crop: crop._id,
            season: payload.seasonId,
            warehouse: payload.warehouseId || undefined,
            purchase: purchase._id,
            unit: purchase.weightUnit,
            quantityReceived: calc.finalPayableQuantity,
            quantityAvailable: calc.finalPayableQuantity,
            costPerUnitPaise: calc.finalRatePaise,
            totalCostPaise: calc.grossAmountPaise,
            stockDate: purchase.purchaseDate,
          },
        ],
        { session }
      );

      await StockMovement.create(
        [
          {
            batch: batch._id,
            crop: crop._id,
            warehouse: payload.warehouseId || undefined,
            movementType: 'STOCK_IN',
            quantity: calc.finalPayableQuantity,
            referenceModel: 'Purchase',
            referenceId: purchase._id,
            notes: `Stock in from ${purchaseNumber}`,
            createdBy: userId,
          },
        ],
        { session }
      );

      await AuditLog.create(
        [
          {
            user: userId,
            action: 'CREATE_PURCHASE',
            entity: 'Purchase',
            entityId: purchase._id,
            details: { purchaseNumber, grossAmountPaise: calc.grossAmountPaise },
          },
        ],
        { session }
      );

      createdPurchase = purchase;
    });

    return createdPurchase;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  calculatePurchaseFigures,
  createPurchase,
};
