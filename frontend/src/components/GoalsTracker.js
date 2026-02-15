import React from 'react';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { LoadingCard, ErrorCard, EmptyState } from './common';
import { Target, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  on_track: {
    label: 'On Track',
    color: 'text-emerald-600',
    bg: 'bg-emerald-100',
    barColor: 'bg-emerald-500',
    Icon: CheckCircle,
  },
  caution: {
    label: 'Caution',
    color: 'text-amber-600',
    bg: 'bg-amber-100',
    barColor: 'bg-amber-500',
    Icon: AlertTriangle,
  },
  warning: {
    label: 'Warning',
    color: 'text-orange-600',
    bg: 'bg-orange-100',
    barColor: 'bg-orange-500',
    Icon: AlertTriangle,
  },
  exceeded: {
    label: 'Exceeded',
    color: 'text-red-600',
    bg: 'bg-red-100',
    barColor: 'bg-red-500',
    Icon: XCircle,
  },
};

function GoalCard({ goal }) {
  const config = STATUS_CONFIG[goal.status] || STATUS_CONFIG.on_track;
  const { Icon } = config;
  const remaining = Math.max(0, goal.monthlyBudget - goal.currentSpent);

  return (
    <div className="p-4 border border-gray-100 rounded-lg hover:border-gray-200 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-800">{goal.category}</span>
        </div>
        <div
          className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.color}`}
        >
          <Icon className="w-3 h-3" />
          {config.label}
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full rounded-full transition-all duration-700 ${config.barColor}`}
          style={{ width: `${Math.min(goal.percentageUsed, 100)}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">
          {formatCurrency(goal.currentSpent)}{' '}
          <span className="text-gray-400">
            / {formatCurrency(goal.monthlyBudget)}
          </span>
        </span>
        <span className="font-medium text-gray-700">
          {formatPercentage(goal.percentageUsed)}
        </span>
      </div>

      <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
        <span>
          {remaining > 0
            ? `${formatCurrency(remaining)} remaining`
            : `${formatCurrency(Math.abs(goal.monthlyBudget - goal.currentSpent))} over budget`}
        </span>
        <span>{goal.daysRemaining} days left</span>
      </div>
    </div>
  );
}

function GoalsTracker({ data, loading, error, onRetry }) {
  if (loading) return <LoadingCard lines={4} />;
  if (error) return <ErrorCard message={error} onRetry={onRetry} />;
  if (!data?.goals?.length) {
    return (
      <EmptyState
        icon={Target}
        title="No spending goals set"
        description="Set budget goals to track your spending."
      />
    );
  }

  const onTrack = data.goals.filter((g) => g.status === 'on_track').length;
  const atRisk = data.goals.filter(
    (g) => g.status === 'warning' || g.status === 'caution'
  ).length;
  const exceeded = data.goals.filter((g) => g.status === 'exceeded').length;

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Budget Goals</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Monthly spending targets
          </p>
        </div>
        <div className="flex gap-3 text-xs">
          <span className="badge-green badge">
            <CheckCircle className="w-3 h-3 mr-1" />
            {onTrack} on track
          </span>
          {atRisk > 0 && (
            <span className="badge-yellow badge">
              <AlertTriangle className="w-3 h-3 mr-1" />
              {atRisk} at risk
            </span>
          )}
          {exceeded > 0 && (
            <span className="badge-red badge">
              <XCircle className="w-3 h-3 mr-1" />
              {exceeded} exceeded
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {data.goals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} />
        ))}
      </div>
    </div>
  );
}

export default GoalsTracker;
