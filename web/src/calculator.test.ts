import { describe, expect, it } from 'vitest';
import { aggregate, calculate, type SheetRow } from './calculator';

describe('calculate', () => {
  it.each([
    ['1 + 2 * 4', 9],
    ['1 for feeder + 2 by table + 2 * 4 in room', 11],
    ['4 in room 2', 6],
    ['40 meters / 4 boards', 10],
    ['(2 windows + 3 doors) * 2', 10],
    ['-2 + 3.5', 1.5],
    ['10 near «apartment 42» / 2', 5],
    ['3 + 2 by window \'number 5\'', 5],
    ['4 in room "№2"', 4],
    ['2 + 3 × 4', 14],
  ])('evaluates %s', (expression, expected) => {
    const normalized = expression.replace('×', '*');
    expect(calculate(normalized).value).toBe(expected);
  });

  it('treats a number after a note as an addition', () => {
    expect(calculate('4 in room 2').value).toBe(6);
  });

  it('ignores all supported quoted comment styles', () => {
    expect(calculate('10 near «apt 42» + 2 “floor 3” + 1 \'room 8\' + 4 "door 9"').value).toBe(17);
  });

  it('reports an unmatched quote', () => {
    expect(calculate('4 + 2 "room 3').error).toBe('Unclosed quotation mark');
  });

  it('reports division by zero', () => {
    expect(calculate('10 / 0').error).toBe('Division by zero');
  });

  it('marks empty and incomplete expressions', () => {
    expect(calculate('').value).toBeNull();
    expect(calculate('2 +').incomplete).toBe(true);
    expect(calculate('(2 + 3').incomplete).toBe(true);
  });

  it('rejects unsupported syntax', () => {
    expect(calculate('2 ** 3').error).toBeTruthy();
  });
});

describe('aggregate', () => {
  const rows: SheetRow[] = [
    { id: '1', expression: '4', unit: 'outlets' },
    { id: '2', expression: '6', unit: ' Outlets ' },
    { id: '3', expression: '2', unit: 'meters' },
    { id: '4', expression: '1 / 0', unit: 'outlets' },
    { id: '5', expression: '3', unit: '' },
  ];

  it('groups units case-insensitively and ignores invalid or unitless rows', () => {
    expect(aggregate(rows)).toEqual([
      { unit: 'outlets', value: 10 },
      { unit: 'meters', value: 2 },
    ]);
  });
});