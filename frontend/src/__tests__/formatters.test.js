import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatDate,
  formatMonth,
  formatMonthShort,
  truncate,
  capitalize,
  changeColorClass,
} from '../utils/formatters';

describe('formatCurrency', () => {
  it('formats ZAR currency correctly', () => {
    const result = formatCurrency(1250.30);
    // Intl formats can vary, but should contain the value
    expect(result).toMatch(/1.*250/);
  });

  it('handles zero', () => {
    const result = formatCurrency(0);
    expect(result).toMatch(/0/);
  });

  it('handles null/undefined', () => {
    expect(formatCurrency(null)).toBe('R0.00');
    expect(formatCurrency(undefined)).toBe('R0.00');
  });
});

describe('formatNumber', () => {
  it('formats numbers with separators', () => {
    const result = formatNumber(15420);
    expect(result).toMatch(/15.*420/);
  });

  it('handles null', () => {
    expect(formatNumber(null)).toBe('0');
  });
});

describe('formatPercentage', () => {
  it('formats basic percentage', () => {
    expect(formatPercentage(29.4)).toBe('29.4%');
  });

  it('shows positive sign when requested', () => {
    expect(formatPercentage(12.5, true)).toBe('+12.5%');
  });

  it('shows negative sign when requested', () => {
    expect(formatPercentage(-3.2, true)).toBe('-3.2%');
  });

  it('handles zero', () => {
    expect(formatPercentage(0)).toBe('0.0%');
  });

  it('handles null', () => {
    expect(formatPercentage(null)).toBe('0%');
  });
});

describe('formatDate', () => {
  it('formats ISO date string', () => {
    const result = formatDate('2023-01-15');
    expect(result).toMatch(/Jan/i);
    expect(result).toMatch(/2023/);
  });

  it('handles empty input', () => {
    expect(formatDate('')).toBe('');
    expect(formatDate(null)).toBe('');
  });
});

describe('formatMonth', () => {
  it('formats YYYY-MM string to readable month', () => {
    const result = formatMonth('2024-03');
    expect(result).toMatch(/Mar/i);
    expect(result).toMatch(/2024/);
  });

  it('handles empty', () => {
    expect(formatMonth('')).toBe('');
  });
});

describe('formatMonthShort', () => {
  it('formats month-only label', () => {
    const result = formatMonthShort('2024-06');
    expect(result).toMatch(/Jun/i);
  });
});

describe('truncate', () => {
  it('truncates long text', () => {
    const result = truncate('This is a very long text that should be truncated', 10);
    expect(result.length).toBeLessThanOrEqual(12); // 10 + ellipsis char
  });

  it('does not truncate short text', () => {
    expect(truncate('Short')).toBe('Short');
  });

  it('handles null', () => {
    expect(truncate(null)).toBe('');
  });
});

describe('capitalize', () => {
  it('capitalizes first letter', () => {
    expect(capitalize('hello')).toBe('Hello');
  });

  it('handles empty', () => {
    expect(capitalize('')).toBe('');
  });
});

describe('changeColorClass', () => {
  it('returns red for positive spending change', () => {
    expect(changeColorClass(5)).toBe('text-red-500');
  });

  it('returns green for negative spending change', () => {
    expect(changeColorClass(-3)).toBe('text-emerald-500');
  });

  it('returns gray for zero', () => {
    expect(changeColorClass(0)).toBe('text-gray-500');
  });
});
