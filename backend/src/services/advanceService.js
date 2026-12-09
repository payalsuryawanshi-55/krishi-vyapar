const mongoose = require('mongoose');
const Advance = require('../models/Advance');
const Farmer = require('../models/Farmer');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/ApiError');
const { toPaise } = require('../utils/money');
const { generateSequenceId } = require('../utils/idGenerator');
const { appendLedgerEntry } = require('./ledgerService');

const createAdvance = async (payload, userId) => {
  const amountPaise = toPaise(payload.amount);
  if (amountPaise <= 0) {
    throw new ApiError(400, 'Advance amount must be greater than zero');
  }

  const session = await mongoose.startSession();
  try {
    let createdAdvance;
    await session.withTransaction(async () => {
      const farmer = await Farmer.findById(payload.farmerId).session(session);
      if (!farmer) throw new ApiError(404, 'Farmer not found');

      const advanceId = await generateSequenceId(Advance, 'advanceId', 'ADV');

      const [advance] = await Advance.create(
        [
          {
            advanceId,
            farmer: farmer._id,
            date: payload.date || new Date(),
            amountPaise,
            adjustedPaise: 0,
            remainingPaise: amountPaise,
            paymentMode: payload.paymentMode || 'Cash',
            referenceNumber: payload.referenceNumber,
            purpose: payload.purpose,
            notes: payload.notes,
            createdBy: userId,
          },
        ],
        { session }
      );

      farmer.advanceBalancePaise += amountPaise;
      await farmer.save({ session });

      await appendLedgerEntry(
        {
          farmerId: farmer._id,
          transactionId: advanceId,
          transactionType: 'ADVANCE_GIVEN',
          date: advance.date,
          description: `Advance given (${advance.paymentMode})${payload.purpose ? ` - ${payload.purpose}` : ''}`,
          debitPaise: amountPaise,
          creditPaise: 0,
          paymentMode: advance.paymentMode,
          referenceId: advance._id,
          createdBy: userId,
        },
        session
      );

      await AuditLog.create(
        [
          {
            user: userId,
            action: 'CREATE_ADVANCE',
            entity: 'Advance',
            entityId: advance._id,
            details: { advanceId, amountPaise, farmerId: farmer._id },
          },
        ],
        { session }
      );

      createdAdvance = advance;
    });

    return createdAdvance;
  } finally {
    await session.endSession();
  }
};

module.exports = { createAdvance };
