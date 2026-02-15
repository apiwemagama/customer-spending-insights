const request = require('supertest');
const app = require('../server');

const CUSTOMER_ID = '12345';
const INVALID_ID = '99999';

describe('Health Check', () => {
  it('GET /api/health should return healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body).toHaveProperty('timestamp');
    expect(res.body).toHaveProperty('uptime');
  });
});

describe('Customer Profile', () => {
  it('GET /api/customers/:id/profile should return customer profile', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/profile`);
    expect(res.status).toBe(200);
    expect(res.body.customerId).toBe(CUSTOMER_ID);
    expect(res.body).toHaveProperty('name');
    expect(res.body).toHaveProperty('email');
    expect(res.body).toHaveProperty('joinDate');
    expect(res.body).toHaveProperty('accountType');
    expect(res.body).toHaveProperty('totalSpent');
    expect(res.body.currency).toBe('ZAR');
  });

  it('should return 404 for invalid customer', async () => {
    const res = await request(app).get(`/api/customers/${INVALID_ID}/profile`);
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});

describe('Spending Summary', () => {
  it('GET /spending/summary should return summary with default period', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/spending/summary`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('period');
    expect(res.body).toHaveProperty('totalSpent');
    expect(res.body).toHaveProperty('transactionCount');
    expect(res.body).toHaveProperty('averageTransaction');
    expect(res.body).toHaveProperty('topCategory');
    expect(res.body).toHaveProperty('comparedToPrevious');
    expect(res.body.comparedToPrevious).toHaveProperty('spentChange');
    expect(res.body.comparedToPrevious).toHaveProperty('transactionChange');
  });

  it('should accept valid period query', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/spending/summary?period=7d`);
    expect(res.status).toBe(200);
    expect(res.body.period).toBe('7d');
  });

  it('should reject invalid period', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/spending/summary?period=2w`);
    expect(res.status).toBe(400);
  });
});

describe('Spending Categories', () => {
  it('GET /spending/categories should return category breakdown', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/spending/categories`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('dateRange');
    expect(res.body).toHaveProperty('totalAmount');
    expect(res.body).toHaveProperty('categories');
    expect(Array.isArray(res.body.categories)).toBe(true);

    if (res.body.categories.length > 0) {
      const cat = res.body.categories[0];
      expect(cat).toHaveProperty('name');
      expect(cat).toHaveProperty('amount');
      expect(cat).toHaveProperty('percentage');
      expect(cat).toHaveProperty('transactionCount');
      expect(cat).toHaveProperty('color');
      expect(cat).toHaveProperty('icon');
    }
  });

  it('should support custom date range', async () => {
    const res = await request(app).get(
      `/api/customers/${CUSTOMER_ID}/spending/categories?startDate=2024-08-01&endDate=2024-09-01`
    );
    expect(res.status).toBe(200);
    expect(res.body.dateRange.startDate).toBe('2024-08-01');
    expect(res.body.dateRange.endDate).toBe('2024-09-01');
  });
});

describe('Spending Trends', () => {
  it('GET /spending/trends should return monthly trends', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/spending/trends`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('trends');
    expect(Array.isArray(res.body.trends)).toBe(true);
    expect(res.body.trends.length).toBe(12); // default

    const trend = res.body.trends[0];
    expect(trend).toHaveProperty('month');
    expect(trend).toHaveProperty('totalSpent');
    expect(trend).toHaveProperty('transactionCount');
    expect(trend).toHaveProperty('averageTransaction');
  });

  it('should respect months parameter', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/spending/trends?months=6`);
    expect(res.status).toBe(200);
    expect(res.body.trends.length).toBe(6);
  });

  it('should cap months at 24', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/spending/trends?months=50`);
    expect(res.status).toBe(200);
    expect(res.body.trends.length).toBeLessThanOrEqual(24);
  });
});

describe('Transactions', () => {
  it('GET /transactions should return paginated transactions', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/transactions`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('transactions');
    expect(res.body).toHaveProperty('pagination');
    expect(Array.isArray(res.body.transactions)).toBe(true);
    expect(res.body.pagination).toHaveProperty('total');
    expect(res.body.pagination).toHaveProperty('limit');
    expect(res.body.pagination).toHaveProperty('offset');
    expect(res.body.pagination).toHaveProperty('hasMore');
  });

  it('should respect limit and offset', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/transactions?limit=5&offset=10`);
    expect(res.status).toBe(200);
    expect(res.body.transactions.length).toBeLessThanOrEqual(5);
    expect(res.body.pagination.offset).toBe(10);
  });

  it('should filter by category', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/transactions?category=Groceries`);
    expect(res.status).toBe(200);
    res.body.transactions.forEach((txn) => {
      expect(txn.category).toBe('Groceries');
    });
  });

  it('should sort by amount descending', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/transactions?sortBy=amount_desc&limit=10`);
    expect(res.status).toBe(200);
    const amounts = res.body.transactions.map((t) => t.amount);
    for (let i = 1; i < amounts.length; i++) {
      expect(amounts[i]).toBeLessThanOrEqual(amounts[i - 1]);
    }
  });

  it('should reject invalid sortBy', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/transactions?sortBy=invalid`);
    expect(res.status).toBe(400);
  });

  it('should have correct transaction shape', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/transactions?limit=1`);
    expect(res.status).toBe(200);
    if (res.body.transactions.length > 0) {
      const txn = res.body.transactions[0];
      expect(txn).toHaveProperty('id');
      expect(txn).toHaveProperty('date');
      expect(txn).toHaveProperty('merchant');
      expect(txn).toHaveProperty('category');
      expect(txn).toHaveProperty('amount');
      expect(txn).toHaveProperty('description');
      expect(txn).toHaveProperty('paymentMethod');
      expect(txn).toHaveProperty('icon');
      expect(txn).toHaveProperty('categoryColor');
    }
  });
});

describe('Spending Goals', () => {
  it('GET /goals should return spending goals', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/goals`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('goals');
    expect(Array.isArray(res.body.goals)).toBe(true);

    if (res.body.goals.length > 0) {
      const goal = res.body.goals[0];
      expect(goal).toHaveProperty('id');
      expect(goal).toHaveProperty('category');
      expect(goal).toHaveProperty('monthlyBudget');
      expect(goal).toHaveProperty('currentSpent');
      expect(goal).toHaveProperty('percentageUsed');
      expect(goal).toHaveProperty('daysRemaining');
      expect(goal).toHaveProperty('status');
      expect(['on_track', 'warning', 'caution', 'exceeded']).toContain(goal.status);
    }
  });
});

describe('Filters', () => {
  it('GET /filters should return available filters', async () => {
    const res = await request(app).get(`/api/customers/${CUSTOMER_ID}/filters`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('categories');
    expect(res.body).toHaveProperty('dateRangePresets');
    expect(Array.isArray(res.body.categories)).toBe(true);
    expect(Array.isArray(res.body.dateRangePresets)).toBe(true);
    expect(res.body.categories.length).toBeGreaterThan(0);
  });
});

describe('404 Handling', () => {
  it('should return 404 for unknown API routes', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});
