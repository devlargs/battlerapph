import { useRef, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useBlocksSyncDragSelect } from '@/pages/Verses/hooks/useBlocksSyncDragSelect';

const ROW_HEIGHT = 10;
const lines = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  timestamp: 0,
  roundNumber: 1,
  speaker: '',
  text: `line ${index + 1}`,
}));
const onTextMouseUp = vi.fn();

function List() {
  const listRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(new Set([20]));
  const { handleMouseDownCapture } = useBlocksSyncDragSelect({
    listRef,
    lines,
    selectedLineIds: selected,
    getLineIndexAtOffset: (offset) => {
      const index = Math.floor(offset / ROW_HEIGHT);
      return index < lines.length ? index : null;
    },
    onSelect: setSelected,
  });

  return (
    <>
      <output>{[...selected].join(',')}</output>
      {}
      <div ref={listRef} data-testid="list" onMouseDownCapture={handleMouseDownCapture}>
        {lines.map((line) => (
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions
          <div key={line.id} data-line-id={line.id} onMouseDown={(e) => e.stopPropagation()}>
            <textarea aria-label={line.text} defaultValue={line.text} onMouseUp={onTextMouseUp} />
            <button type="button">Play {line.id}</button>
          </div>
        ))}
      </div>
    </>
  );
}

const selection = () => screen.getByRole('status').textContent;
const text = (id: number) => screen.getByLabelText<HTMLTextAreaElement>(`line ${id}`);
const moveTo = (clientY: number) => fireEvent.mouseMove(window, { clientY, buttons: 1 });

describe('useBlocksSyncDragSelect', () => {
  beforeEach(() => {
    onTextMouseUp.mockClear();
    render(<List />);
    // A 100px tall list showing ten rows.
    vi.spyOn(screen.getByTestId('list'), 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 100, 100)
    );
  });

  it('selects from the text of one line to the line under the pointer, and back', () => {
    text(3).setSelectionRange(1, 4);
    fireEvent.mouseDown(text(3), { clientY: 25 });
    moveTo(55);
    expect(selection()).toBe('3,4,5,6');
    moveTo(45);
    expect(selection()).toBe('3,4,5');
    moveTo(5);
    expect(selection()).toBe('1,2,3');

    fireEvent.mouseUp(text(1));
    expect(text(3).selectionEnd).toBe(text(3).selectionStart);
    expect(onTextMouseUp).not.toHaveBeenCalled();
    moveTo(95);
    expect(selection()).toBe('1,2,3');
  });

  it('leaves a highlight within one line alone', () => {
    text(3).setSelectionRange(1, 4);
    fireEvent.mouseDown(text(3), { clientY: 22 });
    moveTo(28);
    fireEvent.mouseUp(text(3));
    expect(selection()).toBe('20');
    expect(text(3).selectionEnd).toBe(4);
    expect(onTextMouseUp).toHaveBeenCalledOnce();
  });

  it('adds to the selection with Shift', () => {
    fireEvent.mouseDown(text(1), { clientY: 5, shiftKey: true });
    moveTo(15);
    expect(selection()).toBe('20,1,2');
  });

  it('keeps the lines that scrolled away when the wheel is used', () => {
    const list = screen.getByTestId('list');
    fireEvent.mouseDown(text(3), { clientY: 25 });
    list.scrollTop = 50;
    fireEvent.scroll(list);
    expect(selection()).toBe('20');
    fireEvent.wheel(list);
    fireEvent.scroll(list);
    expect(selection()).toBe('3,4,5,6,7,8');
  });

  it('scrolls and keeps selecting past the bottom edge', async () => {
    fireEvent.mouseDown(text(10), { clientY: 95 });
    moveTo(140);
    await waitFor(() => expect(selection()).toContain('10,11,12,13'));
    fireEvent.mouseUp(window);
  });

  it('does not start from a button', () => {
    fireEvent.mouseDown(screen.getByText('Play 3'), { clientY: 25 });
    moveTo(55);
    expect(selection()).toBe('20');
  });
});
