const FarmerLedger = require('../models/FarmerLedger');

/**
 * Appends an immutable entry to FarmerLedger and returns the new running balance.
 * Positive balance = business owes farmer.
 * Negative balance = farmer has advance balance with business.
 */
const appendLedgerEntry = async (
  {
    farmerId,
    transactionId,
    transactionType,
    date = new Date(),
    description,
    debitPaise = 0,
    creditPaise = 0,
    paymentMode,
    referenceId,
    createdBy,
  },
  session = null
) => {
  const lastEntry = await FarmerLedger.findOne({ farmer: farmerId })
    .sort({ date: -1, createdAt: -1 })
    .session(session)
    .lean();

  const prevBalance = lastEntry ? lastEntry.runningBalancePaise : 0;
  const runningBalancePaise = prevBalance + creditPaise - debitPaise;

  const [entry] = await FarmerLedger.create(
    [
      {
        farmer: farmerId,
        transactionId,
        transactionType,
        date,
        description,
        debitPaise,
        creditPaise,
        runningBalancePaise,
        paymentMode,
        referenceId,
        createdBy,
      },
    ],
    { session }
  );

  return entry;
};

module.exports = { appendLedgerEntry };
