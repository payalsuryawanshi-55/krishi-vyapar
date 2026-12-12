/**
 * Builds a MongoDB date range query from startDate, endDate, and/or Indian financialYear (e.g. "2025-26").
 * Uses IST (+05:30) boundaries so Indian midnight transactions are never excluded.
 */
const parseDate = (dateString, time) => {
  if (typeof dateString !== 'string') return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
  if (!match) return null;

  const [, year, month, day] = match;
  const validationDate = new Date(`${dateString}T00:00:00.000Z`);
  if (
    Number.isNaN(validationDate.getTime())
    || validationDate.getUTCFullYear() !== Number(year)
    || validationDate.getUTCMonth() + 1 !== Number(month)
    || validationDate.getUTCDate() !== Number(day)
  ) {
    return null;
  }

  const date = new Date(`${dateString}T${time}+05:30`);
  return Number.isNaN(date.getTime()) ? null : date;
};

const buildDateRangeQuery = ({ startDate, endDate, financialYear } = {}) => {
  const range = {};

  if (financialYear && /^\d{4}-\d{2}$/.test(financialYear)) {
    const startYear = parseInt(financialYear.split('-')[0], 10);
    range.$gte = new Date(`${startYear}-04-01T00:00:00.000+05:30`);
    range.$lte = new Date(`${startYear + 1}-03-31T23:59:59.999+05:30`);
  }

  if (startDate) {
    const s = parseDate(startDate, '00:00:00.000');
    if (s) {
      range.$gte = s;
    }
  }

  if (endDate) {
    const e = parseDate(endDate, '23:59:59.999');
    if (e) {
      range.$lte = e;
    }
  }

  return Object.keys(range).length > 0 ? range : null;
};

module.exports = { buildDateRangeQuery };
