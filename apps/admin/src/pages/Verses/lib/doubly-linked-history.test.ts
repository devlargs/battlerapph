import { describe, expect, it } from 'vitest';
import { DoublyLinkedHistoryList } from './doubly-linked-history';

describe('DoublyLinkedHistoryList', () => {
  it('supports undo and redo', () => {
    const history = new DoublyLinkedHistoryList<number>(5);
    history.reset(0);
    history.push(1);
    history.push(2);

    expect(history.canUndo()).toBe(true);
    expect(history.canRedo()).toBe(false);
    expect(history.undo()).toBe(1);
    expect(history.canRedo()).toBe(true);
    expect(history.redo()).toBe(2);
  });

  it('truncates redo branch on new push', () => {
    const history = new DoublyLinkedHistoryList<number>(5);
    history.reset(0);
    history.push(1);
    history.push(2);
    history.undo();
    history.push(3);

    expect(history.redo()).toBeNull();
    expect(history.undo()).toBe(1);
  });

  it('enforces max size by dropping oldest entries', () => {
    const history = new DoublyLinkedHistoryList<number>(3);
    history.reset(0);
    history.push(1);
    history.push(2);
    history.push(3);

    while (history.canUndo()) {
      history.undo();
    }

    expect(history.redo()).toBe(2);
    expect(history.canUndo()).toBe(true);
  });
});
