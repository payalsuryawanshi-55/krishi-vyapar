/**
 * Builds a MongoDB date range query from startDate, endDate, and/or Indian financialYear (e.g. "2025-26").
 * Uses IST (+05:30) boundaries so Indian midnight transactions are never excluded.
 */
const buildDateRangeQuery = ({ startDate, endDate, financialYear } = {}) => {
  const range = {};

  if (financialYear && /^\d{4}-\d{2}$/.test(financialYear)) {
    const startYear = parseInt(financialYear.split('-')[0], 10);
    range.$gte = new Date(`${startYear}-04-01T00:00:00.000+05:30`);
    range.$lte = new Date(`${startYear + 1}-03-31T23:59:59.999+05:30`);
  }

  if (startDate) {
    const s = new Date(`${startDate}T00:00:00.000+05:30`);
    if (!Number.isNaN(s.getTime())) {
      range.$gte = s;
    }
  }

  if (endDate) {
    const e = new Date(`${endDate}T23:59:59.999+05:30`);
    if (!Number.isNaN(e.getTime())) {
      range.$lte = e;
    }
  }

  return Object.keys(range).length > 0 ? range : null;
};

module.exports = { buildDateRangeQuery };
