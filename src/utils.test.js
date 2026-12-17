import { describe, it, expect } from 'vitest';
import { toCSV } from './utils';

describe('toCSV', () => {
  it('creates a header and one row per item', () => {
    const csv = toCSV([
      { id: 'EV-001', description: 'Blood sample', collectedBy: 'Tiffany', date: '2026-12-17', status: 'In Lab' },
    ]);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('ID,Description,Collected By,Date,Status');
    expect(lines[1]).toBe('"EV-001","Blood sample","Tiffany","2026-12-17","In Lab"');
  });

  it('escapes quotes inside text', () => {
    const csv = toCSV([{ id: 'EV-002', description: 'Knife, "red" handle', collectedBy: 'A', date: 'd', status: 'Collected' }]);
    expect(csv).toContain('"Knife, ""red"" handle"');
  });

  it('returns only the header for an empty list', () => {
    expect(toCSV([])).toBe('ID,Description,Collected By,Date,Status');
  });
});
