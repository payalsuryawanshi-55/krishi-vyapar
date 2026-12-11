const { buildDateRangeQuery } = require('../src/utils/dateFilter');

describe('Historical Date & Financial Year Filter Utility (IST)', () => {
  test('parses Indian Financial Year 2025-26 in IST (+05:30)', () => {
    const range = buildDateRangeQuery({ financialYear: '2025-26' });
    expect(range.$gte.toISOString()).toBe('2025-03-31T18:30:00.000Z');
    expect(range.$lte.toISOString()).toBe('2026-03-31T18:29:59.999Z');
  });

  test('parses custom startDate and endDate in IST (+05:30)', () => {
    const range = buildDateRangeQuery({ startDate: '2026-01-01', endDate: '2026-01-31' });
    expect(range.$gte.toISOString()).toBe('2025-12-31T18:30:00.000Z');
    expect(range.$lte.toISOString()).toBe('2026-01-31T18:29:59.999Z');
  });

  test('returns null when no filters are provided', () => {
    expect(buildDateRangeQuery({})).toBeNull();
  });
});
