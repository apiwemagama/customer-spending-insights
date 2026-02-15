import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock chart.js to avoid canvas issues in tests
jest.mock('react-chartjs-2', () => ({
  Doughnut: () => <div data-testid="mock-doughnut" />,
  Line: () => <div data-testid="mock-line" />,
  Bar: () => <div data-testid="mock-bar" />,
}));

// Mock the API module
jest.mock('../api/customerApi', () => ({
  customerApi: {
    getProfile: jest.fn().mockResolvedValue({
      customerId: '12345',
      name: 'John Doe',
      email: 'john.doe@email.com',
      joinDate: '2023-01-15',
      accountType: 'premium',
      totalSpent: 15420.50,
      currency: 'ZAR',
    }),
    getSpendingSummary: jest.fn().mockResolvedValue({
      period: '30d',
      totalSpent: 4250.75,
      transactionCount: 47,
      averageTransaction: 90.44,
      topCategory: 'Groceries',
      comparedToPrevious: { spentChange: 12.5, transactionChange: -3.2 },
    }),
    getSpendingCategories: jest.fn().mockResolvedValue({
      dateRange: { startDate: '2024-08-16', endDate: '2024-09-16' },
      totalAmount: 4250.75,
      categories: [
        { name: 'Groceries', amount: 1250.30, percentage: 29.4, transactionCount: 15, color: '#FF6B6B', icon: 'shopping-cart' },
      ],
    }),
    getSpendingTrends: jest.fn().mockResolvedValue({
      trends: [
        { month: '2024-01', totalSpent: 3890.25, transactionCount: 42, averageTransaction: 92.62 },
        { month: '2024-02', totalSpent: 4150.80, transactionCount: 38, averageTransaction: 109.23 },
      ],
    }),
    getTransactions: jest.fn().mockResolvedValue({
      transactions: [
        {
          id: 'txn_123456',
          date: '2024-09-16T14:30:00Z',
          merchant: 'Pick n Pay',
          category: 'Groceries',
          amount: 245.80,
          description: 'Weekly groceries',
          paymentMethod: 'Credit Card',
          icon: 'shopping-cart',
          categoryColor: '#FF6B6B',
        },
      ],
      pagination: { total: 1, limit: 20, offset: 0, hasMore: false },
    }),
    getGoals: jest.fn().mockResolvedValue({
      goals: [
        {
          id: 'goal_001',
          category: 'Entertainment',
          monthlyBudget: 1000.00,
          currentSpent: 650.30,
          percentageUsed: 65.03,
          daysRemaining: 12,
          status: 'on_track',
        },
      ],
    }),
    getFilters: jest.fn().mockResolvedValue({
      categories: [
        { name: 'Groceries', color: '#FF6B6B', icon: 'shopping-cart' },
      ],
      dateRangePresets: [
        { label: 'Last 7 days', value: '7d' },
        { label: 'Last 30 days', value: '30d' },
      ],
    }),
  },
}));

// Import App after mocks
const App = require('../App').default;

describe('App Component', () => {
  it('renders the dashboard header', async () => {
    render(<App />);
    expect(await screen.findByText('John Doe')).toBeInTheDocument();
  });

  it('renders spending insights title', async () => {
    render(<App />);
    expect(await screen.findByText('Spending Insights')).toBeInTheDocument();
  });

  it('renders period selector buttons', async () => {
    render(<App />);
    expect(await screen.findByText('7D')).toBeInTheDocument();
    expect(screen.getByText('30D')).toBeInTheDocument();
    expect(screen.getByText('90D')).toBeInTheDocument();
    expect(screen.getByText('1Y')).toBeInTheDocument();
  });

  it('renders transactions section', async () => {
    render(<App />);
    expect(await screen.findByText('Transactions')).toBeInTheDocument();
  });

  it('renders budget goals section', async () => {
    render(<App />);
    expect(await screen.findByText('Budget Goals')).toBeInTheDocument();
  });

  it('renders the footer', async () => {
    render(<App />);
    expect(
      await screen.findByText(/Customer Spending Insights Dashboard/i)
    ).toBeInTheDocument();
  });
});
