const {
  customers,
  categories,
  dateRangePresets,
  getSpendingSummary,
  getSpendingByCategory,
  getSpendingTrends,
  getFilteredTransactions,
  getGoals,
  parsePeriodToDays,
} = require('../data/mockData');

/**
 * GET /api/customers/:customerId/profile
 */
function getProfile(req, res) {
  const { customerId } = req.params;
  const customer = customers[customerId];

  if (!customer) {
    return res.status(404).json({
      error: 'Customer not found',
      message: `No customer exists with ID: ${customerId}`,
    });
  }

  return res.json(customer);
}

/**
 * GET /api/customers/:customerId/spending/summary
 */
function getSpendingSummaryHandler(req, res) {
  const { customerId } = req.params;
  if (!customers[customerId]) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  const period = req.query.period || '30d';
  const validPeriods = ['7d', '30d', '90d', '1y'];
  if (!validPeriods.includes(period)) {
    return res.status(400).json({
      error: 'Invalid period',
      message: `Period must be one of: ${validPeriods.join(', ')}`,
    });
  }

  const days = parsePeriodToDays(period);
  const summary = getSpendingSummary(customerId, days);
  return res.json(summary);
}

/**
 * GET /api/customers/:customerId/spending/categories
 */
function getCategoriesHandler(req, res) {
  const { customerId } = req.params;
  if (!customers[customerId]) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  const { period = '30d', startDate, endDate } = req.query;

  let start, end;
  if (startDate && endDate) {
    start = startDate;
    end = endDate;
    // Validate date format
    if (isNaN(Date.parse(start)) || isNaN(Date.parse(end))) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
    }
  } else {
    const days = parsePeriodToDays(period);
    const now = new Date('2024-09-16T18:00:00Z');
    const startD = new Date(now);
    startD.setDate(startD.getDate() - days);
    start = startD.toISOString().split('T')[0];
    end = now.toISOString().split('T')[0];
  }

  const result = getSpendingByCategory(customerId, start, end);
  return res.json(result);
}

/**
 * GET /api/customers/:customerId/spending/trends
 */
function getTrendsHandler(req, res) {
  const { customerId } = req.params;
  if (!customers[customerId]) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  let months = parseInt(req.query.months, 10) || 12;
  if (months < 1) months = 1;
  if (months > 24) months = 24;

  const result = getSpendingTrends(customerId, months);
  return res.json(result);
}

/**
 * GET /api/customers/:customerId/transactions
 */
function getTransactionsHandler(req, res) {
  const { customerId } = req.params;
  if (!customers[customerId]) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  let limit = parseInt(req.query.limit, 10) || 20;
  if (limit < 1) limit = 1;
  if (limit > 100) limit = 100;

  let offset = parseInt(req.query.offset, 10) || 0;
  if (offset < 0) offset = 0;

  const { category, startDate, endDate, sortBy = 'date_desc' } = req.query;

  const validSorts = ['date_desc', 'date_asc', 'amount_desc', 'amount_asc'];
  if (!validSorts.includes(sortBy)) {
    return res.status(400).json({
      error: 'Invalid sortBy',
      message: `sortBy must be one of: ${validSorts.join(', ')}`,
    });
  }

  const result = getFilteredTransactions(customerId, {
    limit,
    offset,
    category,
    startDate,
    endDate,
    sortBy,
  });

  return res.json(result);
}

/**
 * GET /api/customers/:customerId/goals
 */
function getGoalsHandler(req, res) {
  const { customerId } = req.params;
  if (!customers[customerId]) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  const result = getGoals(customerId);
  return res.json(result);
}

/**
 * GET /api/customers/:customerId/filters
 */
function getFiltersHandler(req, res) {
  const { customerId } = req.params;
  if (!customers[customerId]) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  return res.json({
    categories,
    dateRangePresets,
  });
}

module.exports = {
  getProfile,
  getSpendingSummaryHandler,
  getCategoriesHandler,
  getTrendsHandler,
  getTransactionsHandler,
  getGoalsHandler,
  getFiltersHandler,
};
