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

  test('builds a start-date-only range', () => {
    const range = buildDateRangeQuery({ startDate: '2026-04-01' });

    expect(range.$gte.toISOString()).toBe('2026-03-31T18:30:00.000Z');
    expect(range.$lte).toBeUndefined();
  });

  test('builds an end-date-only range', () => {
    const range = buildDateRangeQuery({ endDate: '2026-04-01' });

    expect(range.$gte).toBeUndefined();
    expect(range.$lte.toISOString()).toBe('2026-04-01T18:29:59.999Z');
  });

  test('builds a same-day range with IST start and end boundaries', () => {
    const range = buildDateRangeQuery({
      startDate: '2026-06-15',
      endDate: '2026-06-15',
    });

    expect(range.$gte.toISOString()).toBe('2026-06-14T18:30:00.000Z');
    expect(range.$lte.toISOString()).toBe('2026-06-15T18:29:59.999Z');
  });

  test('builds a range across a month boundary', () => {
    const range = buildDateRangeQuery({
      startDate: '2026-01-31',
      endDate: '2026-02-01',
    });

    expect(range.$gte.toISOString()).toBe('2026-01-30T18:30:00.000Z');
    expect(range.$lte.toISOString()).toBe('2026-02-01T18:29:59.999Z');
  });

  test('builds a range across a year boundary', () => {
    const range = buildDateRangeQuery({
      startDate: '2026-12-31',
      endDate: '2027-01-01',
    });

    expect(range.$gte.toISOString()).toBe('2026-12-30T18:30:00.000Z');
    expect(range.$lte.toISOString()).toBe('2027-01-01T18:29:59.999Z');
  });

  test('keeps valid end date when start date is malformed', () => {
    const range = buildDateRangeQuery({
      startDate: 'not-a-date',
      endDate: '2026-04-01',
    });

    expect(range.$gte).toBeUndefined();
    expect(range.$lte.toISOString()).toBe('2026-04-01T18:29:59.999Z');
  });

  test('keeps valid start date when end date is malformed', () => {
    const range = buildDateRangeQuery({
      startDate: '2026-04-01',
      endDate: 'not-a-date',
    });

    expect(range.$gte.toISOString()).toBe('2026-03-31T18:30:00.000Z');
    expect(range.$lte).toBeUndefined();
  });

  test('returns null when both dates are malformed', () => {
    expect(
      buildDateRangeQuery({
        startDate: 'not-a-date',
        endDate: 'also-not-a-date',
      })
    ).toBeNull();
  });

  test('rejects calendar-invalid dates instead of normalizing them', () => {
    expect(buildDateRangeQuery({ startDate: '2026-02-30' })).toBeNull();
    expect(buildDateRangeQuery({ endDate: '2026-02-30' })).toBeNull();
  });

  test('explicit dates override matching financial-year boundaries', () => {
    const range = buildDateRangeQuery({
      financialYear: '2025-26',
      startDate: '2026-01-01',
      endDate: '2026-01-31',
    });

    expect(range.$gte.toISOString()).toBe('2025-12-31T18:30:00.000Z');
    expect(range.$lte.toISOString()).toBe('2026-01-31T18:29:59.999Z');
  });

  test('returns null when no filters are provided', () => {
    expect(buildDateRangeQuery({})).toBeNull();
  });
});
