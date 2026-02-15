import React, { useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { LoadingCard, ErrorCard, EmptyState } from './common';
import { PieChart } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

function CategoryBreakdown({ data, loading, error, onRetry }) {
  const chartData = useMemo(() => {
    if (!data?.categories?.length) return null;
    return {
      labels: data.categories.map((c) => c.name),
      datasets: [
        {
          data: data.categories.map((c) => c.amount),
          backgroundColor: data.categories.map((c) => c.color),
          borderColor: data.categories.map((c) => c.color),
          borderWidth: 2,
          hoverBorderWidth: 3,
          hoverOffset: 8,
        },
      ],
    };
  }, [data]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(0,0,0,0.8)',
          titleFont: { size: 13, weight: 'bold' },
          bodyFont: { size: 12 },
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (context) => {
              const cat = data.categories[context.dataIndex];
              return [
                `Amount: ${formatCurrency(cat.amount)}`,
                `Share: ${formatPercentage(cat.percentage)}`,
                `Transactions: ${cat.transactionCount}`,
              ];
            },
          },
        },
      },
    }),
    [data]
  );

  if (loading) return <LoadingCard lines={6} className="lg:col-span-2" />;
  if (error) return <ErrorCard message={error} onRetry={onRetry} />;
  if (!data?.categories?.length) {
    return (
      <EmptyState
        icon={PieChart}
        title="No category data"
        description="Spending data will appear here once transactions are recorded."
      />
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Spending by Category
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {data.dateRange.startDate} — {data.dateRange.endDate}
          </p>
        </div>
        <p className="text-lg font-bold text-gray-900">
          {formatCurrency(data.totalAmount)}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Doughnut chart */}
        <div className="relative flex items-center justify-center">
          <div className="w-full max-w-[280px] aspect-square">
            {chartData && <Doughnut data={chartData} options={chartOptions} />}
          </div>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-sm text-gray-500">Total</span>
            <span className="text-xl font-bold text-gray-900">
              {formatCurrency(data.totalAmount)}
            </span>
          </div>
        </div>

        {/* Category list */}
        <div className="space-y-3">
          {data.categories.map((cat) => (
            <div key={cat.name} className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 truncate">
                    {cat.name}
                  </span>
                  <span className="text-sm font-semibold text-gray-900 ml-2">
                    {formatCurrency(cat.amount)}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${cat.percentage}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 w-10 text-right">
                    {formatPercentage(cat.percentage)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CategoryBreakdown;
