import { describe, it, expect } from 'vitest';
import reducer, { addItem, setStatus, removeItem, fetchItems } from './evidenceSlice';

const sample = (id, status = 'Collected') => ({
  id,
  description: 'Item ' + id,
  collectedBy: 'Tiffany',
  date: '2026-12-17',
  status,
  custody: [],
});

const start = { items: [], loading: false, error: null };

describe('evidence reducer', () => {
  it('loads items from the server', () => {
    const state = reducer(start, fetchItems.fulfilled([sample('EV-001')], ''));
    expect(state.items).toHaveLength(1);
  });

  it('adds an item', () => {
    const state = reducer(start, addItem.fulfilled(sample('EV-001'), '', {}));
    expect(state.items[0].id).toBe('EV-001');
  });

  it('updates the status of one item', () => {
    const before = { ...start, items: [sample('EV-001'), sample('EV-002')] };
    const state = reducer(before, setStatus.fulfilled(sample('EV-002', 'In Lab'), '', {}));
    expect(state.items[1].status).toBe('In Lab');
    expect(state.items[0].status).toBe('Collected');
  });

  it('removes an item', () => {
    const before = { ...start, items: [sample('EV-001'), sample('EV-002')] };
    const state = reducer(before, removeItem.fulfilled('EV-001', '', 'EV-001'));
    expect(state.items.map((i) => i.id)).toEqual(['EV-002']);
  });

  it('stores the error message when a request fails', () => {
    const action = { type: 'evidence/add/rejected', payload: 'Server down' };
    const state = reducer(start, action);
    expect(state.error).toBe('Server down');
  });
});
