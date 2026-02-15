import React, { useState, useCallback } from 'react';
import {
  ShoppingCart,
  Film,
  Car,
  Utensils,
  ShoppingBag,
  Zap,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { LoadingCard, ErrorCard, EmptyState } from './common';

const ICON_MAP = {
  'shopping-cart': ShoppingCart,
  film: Film,
  car: Car,
  utensils: Utensils,
  'shopping-bag': ShoppingBag,
  zap: Zap,
};

const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Newest First' },
  { value: 'date_asc', label: 'Oldest First' },
  { value: 'amount_desc', label: 'Highest Amount' },
  { value: 'amount_asc', label: 'Lowest Amount' },
];

function TransactionRow({ txn }) {
  const Icon = ICON_MAP[txn.icon] || ShoppingCart;

  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${txn.categoryColor}20` }}
          >
            <Icon className="w-4 h-4" style={{ color: txn.categoryColor }} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {txn.merchant}
            </p>
            <p className="text-xs text-gray-400 truncate">{txn.description}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 hidden sm:table-cell">
        <span
          className="text-xs font-medium px-2 py-1 rounded-full"
          style={{
            backgroundColor: `${txn.categoryColor}15`,
            color: txn.categoryColor,
          }}
        >
          {txn.category}
        </span>
      </td>
      <td className="py-3 px-4 text-sm text-gray-500 hidden md:table-cell">
        {formatDateTime(txn.date)}
      </td>
      <td className="py-3 px-4 text-sm text-gray-500 hidden lg:table-cell">
        {txn.paymentMethod}
      </td>
      <td className="py-3 px-4 text-right">
        <span className="text-sm font-semibold text-gray-900">
          {formatCurrency(txn.amount)}
        </span>
      </td>
    </tr>
  );
}

function TransactionList({
  data,
  loading,
  error,
  onRetry,
  filters,
  onFilterChange,
  categories,
}) {
  const [showFilters, setShowFilters] = useState(false);

  const handleSort = useCallback(
    (e) => {
      onFilterChange({ ...filters, sortBy: e.target.value, offset: 0 });
    },
    [filters, onFilterChange]
  );

  const handleCategory = useCallback(
    (e) => {
      onFilterChange({
        ...filters,
        category: e.target.value || undefined,
        offset: 0,
      });
    },
    [filters, onFilterChange]
  );

  const handlePrev = useCallback(() => {
    const newOffset = Math.max(0, (filters.offset || 0) - (filters.limit || 20));
    onFilterChange({ ...filters, offset: newOffset });
  }, [filters, onFilterChange]);

  const handleNext = useCallback(() => {
    if (data?.pagination?.hasMore) {
      const newOffset = (filters.offset || 0) + (filters.limit || 20);
      onFilterChange({ ...filters, offset: newOffset });
    }
  }, [filters, onFilterChange, data]);

  if (loading && !data) return <LoadingCard lines={8} />;
  if (error) return <ErrorCard message={error} onRetry={onRetry} />;

  const transactions = data?.transactions || [];
  const pagination = data?.pagination || {};

  return (
    <div className="card p-0 overflow-hidden">
      {/* Header / Toolbar */}
      <div className="px-4 sm:px-6 py-4 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Transactions
            </h2>
            <p className="text-sm text-gray-500">
              {pagination.total?.toLocaleString() || 0} total transactions
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary text-sm gap-1"
            >
              <ArrowUpDown className="w-4 h-4" />
              Filters
              {showFilters ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Category
              </label>
              <select
                value={filters.category || ''}
                onChange={handleCategory}
                className="select text-sm"
              >
                <option value="">All Categories</option>
                {(categories || []).map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Sort By
              </label>
              <select
                value={filters.sortBy || 'date_desc'}
                onChange={handleSort}
                className="select text-sm"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      {transactions.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={Search}
            title="No transactions found"
            description="Try adjusting your filters."
          />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4">
                    Merchant
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4 hidden sm:table-cell">
                    Category
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4 hidden md:table-cell">
                    Date
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4 hidden lg:table-cell">
                    Payment
                  </th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn) => (
                  <TransactionRow key={txn.id} txn={txn} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 sm:px-6 py-3 border-t border-gray-100 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Showing {pagination.offset + 1}–
              {Math.min(
                pagination.offset + pagination.limit,
                pagination.total
              )}{' '}
              of {pagination.total?.toLocaleString()}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrev}
                disabled={pagination.offset === 0}
                className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                disabled={!pagination.hasMore}
                className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </>
      )}

      {loading && (
        <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}

export default TransactionList;
