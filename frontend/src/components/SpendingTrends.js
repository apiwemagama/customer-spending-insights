import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { formatCurrency, formatMonthShort } from '../utils/formatters';
import { LoadingCard, ErrorCard, EmptyState } from './common';
import { TrendingUp } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

function SpendingTrends({ data, loading, error, onRetry }) {
  const chartData = useMemo(() => {
    if (!data?.trends?.length) return null;

    return {
      labels: data.trends.map((t) => formatMonthShort(t.month)),
      datasets: [
        {
          label: 'Total Spent',
          data: data.trends.map((t) => t.totalSpent),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.08)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#3b82f6',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 7,
        },
        {
          label: 'Avg Transaction',
          data: data.trends.map((t) => t.averageTransaction),
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.08)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 6,
          borderDash: [5, 5],
        },
      ],
    };
  }, [data]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 20,
            font: { size: 12, family: 'Inter' },
          },
        },
        tooltip: {
          backgroundColor: 'rgba(0,0,0,0.8)',
          titleFont: { size: 13, weight: 'bold' },
          bodyFont: { size: 12 },
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (context) => {
              const label = context.dataset.label || '';
              const value = formatCurrency(context.parsed.y);
              return `${label}: ${value}`;
            },
            afterBody: (tooltipItems) => {
              if (data?.trends) {
                const index = tooltipItems[0].dataIndex;
                const trend = data.trends[index];
                return `Transactions: ${trend.transactionCount}`;
              }
              return '';
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            font: { size: 11, family: 'Inter' },
            color: '#9ca3af',
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(0,0,0,0.04)' },
          ticks: {
            font: { size: 11, family: 'Inter' },
            color: '#9ca3af',
            callback: (value) => formatCurrency(value),
          },
        },
      },
    }),
    [data]
  );

  if (loading) return <LoadingCard lines={5} />;
  if (error) return <ErrorCard message={error} onRetry={onRetry} />;
  if (!data?.trends?.length) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No trend data available"
        description="Monthly spending trends will appear here."
      />
    );
  }

  // Compute summary stats
  const totalOverPeriod = data.trends.reduce((s, t) => s + t.totalSpent, 0);
  const avgMonthly = totalOverPeriod / data.trends.length;
  const latest = data.trends[data.trends.length - 1];
  const previous = data.trends.length > 1 ? data.trends[data.trends.length - 2] : null;
  const monthChange = previous
    ? ((latest.totalSpent - previous.totalSpent) / previous.totalSpent) * 100
    : 0;

  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Monthly Spending Trends
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Last {data.trends.length} months
          </p>
        </div>
        <div className="flex gap-4">
          <div className="text-right">
            <p className="text-xs text-gray-500">Avg Monthly</p>
            <p className="text-sm font-semibold text-gray-900">
              {formatCurrency(avgMonthly)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Month-over-Month</p>
            <p
              className={`text-sm font-semibold ${
                monthChange > 0 ? 'text-red-500' : 'text-emerald-500'
              }`}
            >
              {monthChange > 0 ? '+' : ''}
              {monthChange.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      <div className="h-72 sm:h-80">
        {chartData && <Line data={chartData} options={chartOptions} />}
      </div>
    </div>
  );
}

export default SpendingTrends;
