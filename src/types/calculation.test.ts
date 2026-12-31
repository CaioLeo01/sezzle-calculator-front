import { describe, expect, it } from 'vitest';
import { formatExpression, formatNumber, operandCount, safeCreatedAt } from './calculation';

describe('calculation presentation helpers', () => {
  it('formats each operation expression without recalculating the result', () => {
    expect(formatExpression({ operation: 'add', operands: [2, 3] })).toBe('2 + 3');
    expect(formatExpression({ operation: 'sqrt', operands: [144] })).toBe('√(144)');
    expect(formatExpression({ operation: 'percentage', operands: [200, 15] })).toBe('200 × 15%');
  });

  it('formats numbers using the Brazilian locale and handles all arities', () => {
    expect(formatNumber(1234.5)).toBe('1.234,5');
    expect(operandCount('sqrt')).toBe(1);
    expect(operandCount('power')).toBe(2);
    expect(operandCount('percentage')).toBe(2);
  });

  it('rejects invalid date strings safely', () => {
    expect(safeCreatedAt('not-a-date')).toBeNull();
    expect(safeCreatedAt('2026-12-31T12:00:00Z')).toBeInstanceOf(Date);
  });
});
