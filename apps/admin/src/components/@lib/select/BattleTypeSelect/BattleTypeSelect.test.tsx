import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test-utils';
import { BattleTypeSelect } from './BattleTypeSelect';

describe('BattleTypeSelect', () => {
  it('offers every battle format with its long label', async () => {
    const onChange = vi.fn();
    render(
      <BattleTypeSelect
        name="type"
        value="TWO_VS_TWO"
        onChange={onChange}
        onBlur={vi.fn()}
        required
        error={undefined}
      />
    );

    expect(screen.getByDisplayValue('2 on 2')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('textbox', { name: /battle type/i }));
    const options = (await screen.findAllByRole('option', { hidden: true })).map(
      (option) => option.textContent
    );
    expect(options).toEqual([
      '1 on 1',
      '1 on 1 on 1 (3-way)',
      '2 on 2',
      '3 on 3',
      '5 on 5',
      'Royal Rumble',
    ]);

    await userEvent.click(screen.getByRole('option', { name: 'Royal Rumble', hidden: true }));
    expect(onChange).toHaveBeenCalledWith('ROYAL_RUMBLE', expect.anything());
  });
});
