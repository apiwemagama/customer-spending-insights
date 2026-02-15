/**
 * Mock data for the Customer Spending Insights Dashboard.
 * All monetary values are in ZAR (South African Rand).
 */

const customers = {
  '12345': {
    customerId: '12345',
    name: 'John Doe',
    email: 'john.doe@email.com',
    joinDate: '2023-01-15',
    accountType: 'premium',
    totalSpent: 15420.5,
    currency: 'ZAR',
  },
  '67890': {
    customerId: '67890',
    name: 'Jane Smith',
    email: 'jane.smith@email.com',
    joinDate: '2023-06-20',
    accountType: 'standard',
    totalSpent: 9830.25,
    currency: 'ZAR',
  },
};

const categories = [
  { name: 'Groceries', color: '#FF6B6B', icon: 'shopping-cart' },
  { name: 'Entertainment', color: '#4ECDC4', icon: 'film' },
  { name: 'Transportation', color: '#45B7D1', icon: 'car' },
  { name: 'Dining', color: '#F7DC6F', icon: 'utensils' },
  { name: 'Shopping', color: '#BB8FCE', icon: 'shopping-bag' },
  { name: 'Utilities', color: '#85C1E9', icon: 'zap' },
];

const categoryMap = {};
categories.forEach((c) => {
  categoryMap[c.name] = c;
});

const dateRangePresets = [
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'Last 90 days', value: '90d' },
  { label: 'Last year', value: '1y' },
];

const merchants = {
  Groceries: ['Pick n Pay', 'Woolworths Food', 'Checkers', 'Spar', 'Food Lover\'s Market'],
  Entertainment: ['Netflix', 'Showmax', 'Ster-Kinekor', 'Nu Metro', 'Spotify'],
  Transportation: ['Uber', 'Bolt', 'Gautrain', 'Shell', 'Engen'],
  Dining: ['Nando\'s', 'Spur', 'Ocean Basket', 'Vida e Caffè', 'Mugg & Bean'],
  Shopping: ['Takealot', 'Mr Price', 'Cotton On', 'Dis-Chem', 'Clicks'],
  Utilities: ['Eskom', 'City of Cape Town', 'Telkom', 'Vodacom', 'MTN'],
};

const paymentMethods = ['Credit Card', 'Debit Card', 'Debit Order', 'EFT', 'Mobile Payment'];

/**
 * Generate a deterministic set of transactions for a customer.
 */
function generateTransactions(customerId) {
  const seed = parseInt(customerId, 10) || 12345;
  const transactions = [];
  const now = new Date('2024-09-16T18:00:00Z');
  let txnId = 100000;

  // Generate 14 months of transactions
  for (let dayOffset = 0; dayOffset < 420; dayOffset++) {
    const date = new Date(now);
    date.setDate(date.getDate() - dayOffset);

    // 0–3 transactions per day
    const txnsPerDay = ((seed + dayOffset * 7) % 4);
    for (let t = 0; t < txnsPerDay; t++) {
      const catIndex = (seed + dayOffset + t * 3) % categories.length;
      const cat = categories[catIndex];
      const merchantList = merchants[cat.name];
      const merchant = merchantList[(seed + dayOffset + t) % merchantList.length];
      const hour = 8 + ((seed + dayOffset + t * 5) % 14);
      const minute = (seed + dayOffset * 3 + t * 17) % 60;
      const txnDate = new Date(date);
      txnDate.setHours(hour, minute, 0, 0);

      // Amount between 25 and 500
      const amount = Math.round((25 + ((seed * (dayOffset + 1) * (t + 1) * 37) % 47500) / 100) * 100) / 100;

      const descriptions = {
        Groceries: ['Weekly groceries', 'Monthly shop', 'Quick essentials', 'Household items'],
        Entertainment: ['Monthly subscription', 'Movie tickets', 'Streaming service', 'Concert tickets'],
        Transportation: ['Ride to work', 'Fuel top-up', 'Monthly pass', 'Airport transfer'],
        Dining: ['Lunch with colleagues', 'Dinner out', 'Coffee run', 'Weekend brunch'],
        Shopping: ['Online order', 'Clothing purchase', 'Health & beauty', 'Electronics'],
        Utilities: ['Monthly electricity', 'Water bill', 'Internet service', 'Mobile data'],
      };

      const descList = descriptions[cat.name];
      const description = descList[(seed + dayOffset + t) % descList.length];
      const paymentMethod = paymentMethods[(seed + dayOffset + t * 2) % paymentMethods.length];

      transactions.push({
        id: `txn_${txnId++}`,
        date: txnDate.toISOString(),
        merchant,
        category: cat.name,
        amount,
        description,
        paymentMethod,
        icon: cat.icon,
        categoryColor: cat.color,
      });
    }
  }

  return transactions;
}

// Pre-generate and cache transactions for known customers
const transactionCache = {};
function getTransactions(customerId) {
  if (!transactionCache[customerId]) {
    transactionCache[customerId] = generateTransactions(customerId);
  }
  return transactionCache[customerId];
}

/**
 * Compute spending summary for a customer within a date range.
 */
function getSpendingSummary(customerId, periodDays) {
  const txns = getTransactions(customerId);
  const now = new Date('2024-09-16T18:00:00Z');
  const start = new Date(now);
  start.setDate(start.getDate() - periodDays);
  const prevStart = new Date(start);
  prevStart.setDate(prevStart.getDate() - periodDays);

  const currentTxns = txns.filter((t) => {
    const d = new Date(t.date);
    return d >= start && d <= now;
  });

  const prevTxns = txns.filter((t) => {
    const d = new Date(t.date);
    return d >= prevStart && d < start;
  });

  const totalSpent = currentTxns.reduce((sum, t) => sum + t.amount, 0);
  const prevTotal = prevTxns.reduce((sum, t) => sum + t.amount, 0);

  const catTotals = {};
  currentTxns.forEach((t) => {
    catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
  });
  const topCategory = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];

  return {
    period: periodDays <= 7 ? '7d' : periodDays <= 30 ? '30d' : periodDays <= 90 ? '90d' : '1y',
    totalSpent: Math.round(totalSpent * 100) / 100,
    transactionCount: currentTxns.length,
    averageTransaction: currentTxns.length > 0
      ? Math.round((totalSpent / currentTxns.length) * 100) / 100
      : 0,
    topCategory: topCategory ? topCategory[0] : 'N/A',
    comparedToPrevious: {
      spentChange: prevTotal > 0
        ? Math.round(((totalSpent - prevTotal) / prevTotal) * 1000) / 10
        : 0,
      transactionChange: prevTxns.length > 0
        ? Math.round(((currentTxns.length - prevTxns.length) / prevTxns.length) * 1000) / 10
        : 0,
    },
  };
}

/**
 * Compute spending by category within a date range.
 */
function getSpendingByCategory(customerId, startDate, endDate) {
  const txns = getTransactions(customerId);
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const filtered = txns.filter((t) => {
    const d = new Date(t.date);
    return d >= start && d <= end;
  });

  const totalAmount = filtered.reduce((sum, t) => sum + t.amount, 0);
  const catMap = {};
  filtered.forEach((t) => {
    if (!catMap[t.category]) {
      catMap[t.category] = { amount: 0, count: 0 };
    }
    catMap[t.category].amount += t.amount;
    catMap[t.category].count++;
  });

  const catResults = Object.entries(catMap)
    .map(([name, data]) => ({
      name,
      amount: Math.round(data.amount * 100) / 100,
      percentage: totalAmount > 0
        ? Math.round((data.amount / totalAmount) * 1000) / 10
        : 0,
      transactionCount: data.count,
      color: categoryMap[name]?.color || '#999999',
      icon: categoryMap[name]?.icon || 'circle',
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    dateRange: {
      startDate: startDate,
      endDate: endDate,
    },
    totalAmount: Math.round(totalAmount * 100) / 100,
    categories: catResults,
  };
}

/**
 * Compute monthly spending trends.
 */
function getSpendingTrends(customerId, months) {
  const txns = getTransactions(customerId);
  const now = new Date('2024-09-16T18:00:00Z');
  const trends = [];

  for (let i = months - 1; i >= 0; i--) {
    const year = now.getFullYear();
    const month = now.getMonth() - i;
    const d = new Date(year, month, 1);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

    const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
    const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

    const monthTxns = txns.filter((t) => {
      const td = new Date(t.date);
      return td >= monthStart && td <= monthEnd;
    });

    const totalSpent = monthTxns.reduce((sum, t) => sum + t.amount, 0);

    trends.push({
      month: monthStr,
      totalSpent: Math.round(totalSpent * 100) / 100,
      transactionCount: monthTxns.length,
      averageTransaction: monthTxns.length > 0
        ? Math.round((totalSpent / monthTxns.length) * 100) / 100
        : 0,
    });
  }

  return { trends };
}

/**
 * Get filtered and paginated transactions.
 */
function getFilteredTransactions(customerId, { limit = 20, offset = 0, category, startDate, endDate, sortBy = 'date_desc' }) {
  let txns = [...getTransactions(customerId)];

  if (category) {
    txns = txns.filter((t) => t.category.toLowerCase() === category.toLowerCase());
  }
  if (startDate) {
    const start = new Date(startDate);
    txns = txns.filter((t) => new Date(t.date) >= start);
  }
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    txns = txns.filter((t) => new Date(t.date) <= end);
  }

  // Sort
  switch (sortBy) {
    case 'date_asc':
      txns.sort((a, b) => new Date(a.date) - new Date(b.date));
      break;
    case 'amount_desc':
      txns.sort((a, b) => b.amount - a.amount);
      break;
    case 'amount_asc':
      txns.sort((a, b) => a.amount - b.amount);
      break;
    case 'date_desc':
    default:
      txns.sort((a, b) => new Date(b.date) - new Date(a.date));
      break;
  }

  const total = txns.length;
  const paged = txns.slice(offset, offset + limit);

  return {
    transactions: paged,
    pagination: {
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    },
  };
}

/**
 * Get spending goals for a customer.
 */
function getGoals(customerId) {
  const txns = getTransactions(customerId);
  const now = new Date('2024-09-16T18:00:00Z');
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysRemaining = daysInMonth - now.getDate();

  const monthTxns = txns.filter((t) => new Date(t.date) >= monthStart && new Date(t.date) <= now);

  const catSpending = {};
  monthTxns.forEach((t) => {
    catSpending[t.category] = (catSpending[t.category] || 0) + t.amount;
  });

  const budgets = {
    Entertainment: 1000.0,
    Groceries: 1500.0,
    Transportation: 800.0,
    Dining: 600.0,
    Shopping: 700.0,
    Utilities: 500.0,
  };

  const goals = Object.entries(budgets).map(([category, monthlyBudget], index) => {
    const currentSpent = Math.round((catSpending[category] || 0) * 100) / 100;
    const percentageUsed = Math.round((currentSpent / monthlyBudget) * 10000) / 100;

    let status = 'on_track';
    if (percentageUsed >= 100) status = 'exceeded';
    else if (percentageUsed >= 85) status = 'warning';
    else if (percentageUsed >= 70) status = 'caution';

    return {
      id: `goal_${String(index + 1).padStart(3, '0')}`,
      category,
      monthlyBudget,
      currentSpent,
      percentageUsed,
      daysRemaining,
      status,
    };
  });

  return { goals };
}

/**
 * Parse period string to number of days.
 */
function parsePeriodToDays(period) {
  const map = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
  return map[period] || 30;
}

module.exports = {
  customers,
  categories,
  categoryMap,
  dateRangePresets,
  getTransactions,
  getSpendingSummary,
  getSpendingByCategory,
  getSpendingTrends,
  getFilteredTransactions,
  getGoals,
  parsePeriodToDays,
};
