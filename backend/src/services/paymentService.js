const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Farmer = require('../models/Farmer');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { toPaise } = require('../utils/money');
const { generateSequenceId } = require('../utils/idGenerator');
const { appendLedgerEntry } = require('./ledgerService');

const createPayment = async (payload, userId) => {
  const amountPaise = toPaise(payload.amount);
  if (amountPaise <= 0) {
    throw new ApiError(400, 'Payment amount must be greater than zero');
  }

  const session = await mongoose.startSession();
  try {
    let createdPayment;
    await session.withTransaction(async () => {
      const farmer = await Farmer.findById(payload.farmerId).session(session);
      if (!farmer) throw new ApiError(404, 'Farmer not found');

      if (amountPaise > farmer.payableBalancePaise) {
        throw new ApiError(
          400,
          'Payment exceeds farmer payable balance. Record an advance instead.'
        );
      }

      const paymentId = await generateSequenceId(Payment, 'paymentId', 'PAY');

      const [payment] = await Payment.create(
        [
          {
            paymentId,
            farmer: farmer._id,
            purchase: payload.purchaseId || undefined,
            paymentDate: payload.paymentDate || new Date(),
            amountPaise,
            paymentMode: payload.paymentMode || 'Cash',
            transactionReference: payload.transactionReference,
            notes: payload.notes,
            createdBy: userId,
          },
        ],
        { session }
      );

      farmer.payableBalancePaise -= amountPaise;
      await farmer.save({ session });

      await appendLedgerEntry(
        {
          farmerId: farmer._id,
          transactionId: paymentId,
          transactionType: 'PAYMENT_MADE',
          date: payment.paymentDate,
          description: `Payment made (${payment.paymentMode})${payload.transactionReference ? ` Ref: ${payload.transactionReference}` : ''}`,
          debitPaise: amountPaise,
          creditPaise: 0,
          paymentMode: payment.paymentMode,
          referenceId: payment._id,
          createdBy: userId,
        },
        session
      );

      await AuditLog.create(
        [
          {
            user: userId,
            action: 'CREATE_PAYMENT',
            entity: 'Payment',
            entityId: payment._id,
            details: { paymentId, amountPaise, farmerId: farmer._id },
          },
        ],
        { session }
      );

      createdPayment = payment;
    });

    return createdPayment;
  } finally {
    await session.endSession();
  }
};

module.exports = { createPayment };
