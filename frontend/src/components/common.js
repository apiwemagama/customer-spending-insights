import React from 'react';

function LoadingCard({ className = '', lines = 3 }) {
  return (
    <div className={`card animate-pulse ${className}`}>
      <div className="h-4 w-32 skeleton rounded mb-4" />
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 skeleton rounded mb-3"
          style={{ width: `${80 - i * 15}%` }}
        />
      ))}
    </div>
  );
}

function ErrorCard({ message, onRetry }) {
  return (
    <div className="card border-red-200 bg-red-50">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-red-800 font-medium">Error loading data</p>
          <p className="text-red-600 text-sm mt-1">{message}</p>
        </div>
        {onRetry && (
          <button onClick={onRetry} className="btn-secondary text-sm">
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="card flex flex-col items-center justify-center py-12 text-center">
      {Icon && <Icon className="w-12 h-12 text-gray-300 mb-4" />}
      <h3 className="text-gray-500 font-medium">{title}</h3>
      {description && (
        <p className="text-gray-400 text-sm mt-1">{description}</p>
      )}
    </div>
  );
}

export { LoadingCard, ErrorCard, EmptyState };
