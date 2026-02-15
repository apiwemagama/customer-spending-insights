/**
 * Formatting utilities for currency, dates, percentages, and numbers.
 */

const DEFAULT_CURRENCY = 'ZAR';
const DEFAULT_LOCALE = 'en-ZA';

/**
 * Format a number as currency (ZAR by default).
 * @param {number} amount
 * @param {string} currency
 * @returns {string}
 */
export function formatCurrency(amount, currency = DEFAULT_CURRENCY) {
  if (amount == null || isNaN(amount)) return 'R0.00';
  return new Intl.NumberFormat(DEFAULT_LOCALE, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format a number with commas.
 * @param {number} num
 * @returns {string}
 */
export function formatNumber(num) {
  if (num == null || isNaN(num)) return '0';
  return new Intl.NumberFormat(DEFAULT_LOCALE).format(num);
}

/**
 * Format a percentage with optional sign.
 * @param {number} value
 * @param {boolean} showSign - whether to show + for positive
 * @returns {string}
 */
export function formatPercentage(value, showSign = false) {
  if (value == null || isNaN(value)) return '0%';
  const formatted = `${Math.abs(value).toFixed(1)}%`;
  if (showSign) {
    if (value > 0) return `+${formatted}`;
    if (value < 0) return `-${formatted}`;
  }
  return formatted;
}

/**
 * Format an ISO date string to a readable form.
 * @param {string} dateStr - ISO 8601 date string
 * @param {object} options
 * @returns {string}
 */
export function formatDate(dateStr, options = {}) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const defaultOpts = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  };
  return date.toLocaleDateString(DEFAULT_LOCALE, defaultOpts);
}

/**
 * Format an ISO date string to include time.
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDateTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString(DEFAULT_LOCALE, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format a month string (YYYY-MM) to a readable label.
 * @param {string} monthStr - e.g. "2024-03"
 * @returns {string}
 */
export function formatMonth(monthStr) {
  if (!monthStr) return '';
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString(DEFAULT_LOCALE, { month: 'short', year: 'numeric' });
}

/**
 * Format a month string (YYYY-MM) to a short label for charts.
 * @param {string} monthStr - e.g. "2024-03"
 * @returns {string}
 */
export function formatMonthShort(monthStr) {
  if (!monthStr) return '';
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString(DEFAULT_LOCALE, { month: 'short' });
}

/**
 * Get a relative time description (e.g., "2 days ago").
 * @param {string} dateStr
 * @returns {string}
 */
export function timeAgo(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now - date) / 1000);

  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
    }
  }
  return 'Just now';
}

/**
 * Truncate text to a maximum length.
 * @param {string} text
 * @param {number} maxLen
 * @returns {string}
 */
export function truncate(text, maxLen = 30) {
  if (!text) return '';
  return text.length > maxLen ? `${text.slice(0, maxLen)}…` : text;
}

/**
 * Capitalize the first letter of a string.
 * @param {string} str
 * @returns {string}
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Determine CSS class for a change value (positive/negative).
 * @param {number} value
 * @returns {string}
 */
export function changeColorClass(value) {
  if (value > 0) return 'text-red-500';
  if (value < 0) return 'text-emerald-500';
  return 'text-gray-500';
}

/**
 * Determine CSS class for a change in something good to increase (e.g. savings).
 * @param {number} value
 * @returns {string}
 */
export function positiveChangeColorClass(value) {
  if (value > 0) return 'text-emerald-500';
  if (value < 0) return 'text-red-500';
  return 'text-gray-500';
}
