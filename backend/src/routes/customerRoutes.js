const express = require('express');
const router = express.Router();
const {
  getProfile,
  getSpendingSummaryHandler,
  getCategoriesHandler,
  getTrendsHandler,
  getTransactionsHandler,
  getGoalsHandler,
  getFiltersHandler,
} = require('../controllers/customerController');

// Customer profile
router.get('/:customerId/profile', getProfile);

// Spending summary
router.get('/:customerId/spending/summary', getSpendingSummaryHandler);

// Spending by category
router.get('/:customerId/spending/categories', getCategoriesHandler);

// Monthly spending trends
router.get('/:customerId/spending/trends', getTrendsHandler);

// Transactions (with filtering & pagination)
router.get('/:customerId/transactions', getTransactionsHandler);

// Spending goals
router.get('/:customerId/goals', getGoalsHandler);

// Available filters
router.get('/:customerId/filters', getFiltersHandler);

module.exports = router;
