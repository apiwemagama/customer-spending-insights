import React, { useState, useCallback, useEffect } from 'react';
import { customerApi } from './api/customerApi';
import { useApi } from './hooks/useApi';
import Header from './components/Header';
import SpendingSummary from './components/SpendingSummary';
import CategoryBreakdown from './components/CategoryBreakdown';
import SpendingTrends from './components/SpendingTrends';
import TransactionVolumeChart from './components/TransactionVolumeChart';
import GoalsTracker from './components/GoalsTracker';
import TransactionList from './components/TransactionList';
import PeriodSelector from './components/PeriodSelector';
import { Activity } from 'lucide-react';

const CUSTOMER_ID = '12345';

const PERIOD_OPTIONS = [
  { label: '7D', value: '7d' },
  { label: '30D', value: '30d' },
  { label: '90D', value: '90d' },
  { label: '1Y', value: '1y' },
];

function App() {
  const [period, setPeriod] = useState('30d');
  const [txnFilters, setTxnFilters] = useState({
    limit: 20,
    offset: 0,
    sortBy: 'date_desc',
  });

  // ── Data fetching ──────────────────────────────────────────
  const profile = useApi(
    () => customerApi.getProfile(CUSTOMER_ID),
    [CUSTOMER_ID]
  );

  const summary = useApi(
    () => customerApi.getSpendingSummary(CUSTOMER_ID, period),
    [CUSTOMER_ID, period]
  );

  const categories = useApi(
    () => customerApi.getSpendingCategories(CUSTOMER_ID, { period }),
    [CUSTOMER_ID, period]
  );

  const trends = useApi(
    () => customerApi.getSpendingTrends(CUSTOMER_ID, 12),
    [CUSTOMER_ID]
  );

  const goals = useApi(
    () => customerApi.getGoals(CUSTOMER_ID),
    [CUSTOMER_ID]
  );

  const filters = useApi(
    () => customerApi.getFilters(CUSTOMER_ID),
    [CUSTOMER_ID]
  );

  // Transactions — refetched when filters change
  const [txnData, setTxnData] = useState(null);
  const [txnLoading, setTxnLoading] = useState(true);
  const [txnError, setTxnError] = useState(null);

  const fetchTransactions = useCallback(async () => {
    try {
      setTxnLoading(true);
      setTxnError(null);
      const result = await customerApi.getTransactions(
        CUSTOMER_ID,
        txnFilters
      );
      setTxnData(result);
    } catch (err) {
      setTxnError(err.message);
    } finally {
      setTxnLoading(false);
    }
  }, [txnFilters]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleTxnFilterChange = useCallback((newFilters) => {
    setTxnFilters(newFilters);
  }, []);

  // ── Render ─────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header profile={profile.data} loading={profile.loading} />

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Period selector + title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Activity className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-bold text-gray-900">
              Spending Insights
            </h2>
          </div>
          <PeriodSelector
            value={period}
            onChange={setPeriod}
            options={PERIOD_OPTIONS}
          />
        </div>

        {/* Summary cards */}
        <SpendingSummary
          data={summary.data}
          loading={summary.loading}
          error={summary.error}
          onRetry={summary.refetch}
        />

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CategoryBreakdown
            data={categories.data}
            loading={categories.loading}
            error={categories.error}
            onRetry={categories.refetch}
          />
          <SpendingTrends
            data={trends.data}
            loading={trends.loading}
            error={trends.error}
            onRetry={trends.refetch}
          />
        </div>

        {/* Volume chart + Goals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TransactionVolumeChart
            data={trends.data}
            loading={trends.loading}
            error={trends.error}
            onRetry={trends.refetch}
          />
          <GoalsTracker
            data={goals.data}
            loading={goals.loading}
            error={goals.error}
            onRetry={goals.refetch}
          />
        </div>

        {/* Transactions table */}
        <TransactionList
          data={txnData}
          loading={txnLoading}
          error={txnError}
          onRetry={fetchTransactions}
          filters={txnFilters}
          onFilterChange={handleTxnFilterChange}
          categories={filters.data?.categories}
        />
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-gray-400">
          Customer Spending Insights Dashboard &middot; Built with React &amp;
          Chart.js &middot; All data is mocked for demonstration purposes.
        </div>
      </footer>
    </div>
  );
}

export default App;
