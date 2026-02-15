import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { formatCurrency, formatMonthShort } from '../utils/formatters';
import { LoadingCard, ErrorCard } from './common';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function TransactionVolumeChart({ data, loading, error, onRetry }) {
  const chartData = useMemo(() => {
    if (!data?.trends?.length) return null;

    return {
      labels: data.trends.map((t) => formatMonthShort(t.month)),
      datasets: [
        {
          label: 'Transactions',
          data: data.trends.map((t) => t.transactionCount),
          backgroundColor: 'rgba(139, 92, 246, 0.7)',
          borderColor: 'rgba(139, 92, 246, 1)',
          borderWidth: 1,
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    };
  }, [data]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(0,0,0,0.8)',
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            afterLabel: (context) => {
              const trend = data.trends[context.dataIndex];
              return `Avg: ${formatCurrency(trend.averageTransaction)}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11, family: 'Inter' }, color: '#9ca3af' },
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(0,0,0,0.04)' },
          ticks: { font: { size: 11, family: 'Inter' }, color: '#9ca3af', stepSize: 5 },
        },
      },
    }),
    [data]
  );

  if (loading) return <LoadingCard lines={4} />;
  if (error) return <ErrorCard message={error} onRetry={onRetry} />;
  if (!data?.trends?.length) return null;

  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">
        Transaction Volume
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        Number of transactions per month
      </p>
      <div className="h-64">
        {chartData && <Bar data={chartData} options={chartOptions} />}
      </div>
    </div>
  );
}

export default TransactionVolumeChart;
