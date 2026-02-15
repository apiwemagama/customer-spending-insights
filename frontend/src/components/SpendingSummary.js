import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  DollarSign,
  BarChart3,
  Hash,
  Tag,
} from 'lucide-react';
import { formatCurrency, formatNumber, formatPercentage, changeColorClass } from '../utils/formatters';
import { LoadingCard, ErrorCard } from './common';

function StatCard({ icon: Icon, label, value, change, changeLabel, iconColor }) {
  const isPositiveSpending = change > 0;
  const ChangeIcon = change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus;

  return (
    <div className="card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        <div className={`p-2 rounded-lg ${iconColor || 'bg-primary-100'}`}>
          <Icon className={`w-5 h-5 ${iconColor ? 'text-white' : 'text-primary-600'}`} />
        </div>
      </div>
      <div>
        <p className="stat-value">{value}</p>
        {change !== undefined && (
          <div className="flex items-center gap-1 mt-1">
            <ChangeIcon className={`w-4 h-4 ${changeColorClass(change)}`} />
            <span className={`text-sm font-medium ${changeColorClass(change)}`}>
              {formatPercentage(change, true)}
            </span>
            {changeLabel && (
              <span className="text-xs text-gray-400 ml-1">{changeLabel}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SpendingSummary({ data, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <LoadingCard key={i} lines={2} />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorCard message={error} onRetry={onRetry} />;
  }

  if (!data) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        icon={DollarSign}
        label="Total Spent"
        value={formatCurrency(data.totalSpent)}
        change={data.comparedToPrevious?.spentChange}
        changeLabel="vs previous period"
        iconColor="bg-primary-600"
      />
      <StatCard
        icon={Hash}
        label="Transactions"
        value={formatNumber(data.transactionCount)}
        change={data.comparedToPrevious?.transactionChange}
        changeLabel="vs previous period"
        iconColor="bg-emerald-500"
      />
      <StatCard
        icon={BarChart3}
        label="Average Transaction"
        value={formatCurrency(data.averageTransaction)}
        iconColor="bg-violet-500"
      />
      <StatCard
        icon={Tag}
        label="Top Category"
        value={data.topCategory}
        iconColor="bg-amber-500"
      />
    </div>
  );
}

export default SpendingSummary;
