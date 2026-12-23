import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test-utils';
import { BracketBoard } from './BracketBoard';

describe('BracketBoard', () => {
  it('draws a 16-entrant bracket with mirrored halves and the Finals in the centre', () => {
    render(
      <BracketBoard
        size={16}
        matchHeight={80}
        renderMatch={(round, position) => <span>{`m${round}-${position}`}</span>}
      />
    );
    const board = screen.getByTestId('bracket-board');
    const [left, centre, right] = Array.from(board.children) as HTMLElement[];

    expect(left.textContent).toContain('Left bracket');
    expect(right.textContent).toContain('Right bracket');
    expect(centre.textContent).toContain('Finals');
    expect(centre.textContent).toContain('m4-1');

    for (const position of [1, 2, 3, 4]) expect(left.textContent).toContain(`m1-${position}`);
    for (const position of [5, 6, 7, 8]) expect(right.textContent).toContain(`m1-${position}`);
    expect(left.textContent).toContain('m2-2');
    expect(right.textContent).toContain('m2-3');
    expect(left.textContent).toContain('m3-1');
    expect(right.textContent).toContain('m3-2');
    expect(screen.getAllByText('Elimination')).toHaveLength(2);
    expect(screen.getAllByText('Quarterfinals')).toHaveLength(2);
    expect(screen.getAllByText('Semifinals')).toHaveLength(2);
  });
});
