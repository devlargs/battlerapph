import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { render, screen } from '@/test-utils';
import { VerseGroupSearchSelect } from './VerseGroupSearchSelect';

const names = vi.hoisted(() => ({
  data: [
    {
      id: 'mhot',
      battleId: 'btl_mhot',
      battleName: 'Mhot vs Onaks',
      label: '12 month bars',
      roundNumber: 3,
      speaker: 'Mhot',
    },
    {
      id: 'deleted',
      battleId: 'btl_open',
      battleName: 'GL vs Vitrum',
      label: 'Deleted in the editor',
      roundNumber: 1,
      speaker: 'GL',
    },
  ],
}));

vi.mock('@/api/battles', () => ({
  useVerseGroupNamesQuery: () => ({ data: names.data, isLoading: false, isError: false }),
}));

function setup(value = '') {
  const onChange = vi.fn();
  render(
    <VerseGroupSearchSelect
      value={value}
      onChange={onChange}
      currentBattleId="btl_open"
      localGroups={[{ id: 'local', label: 'Not saved yet', speaker: 'GL' }]}
    />
  );
  return { onChange, input: screen.getByRole('textbox', { name: 'Target verse group' }) };
}

const optionTexts = () =>
  screen.queryAllByRole('option', { hidden: true }).map((option) => option.textContent);

it("lists the editor's groups and those of other battles without typing", async () => {
  const { input } = setup();
  await userEvent.click(input);
  expect(optionTexts()).toEqual(['Not saved yet', 'Mhot vs Onaks · 12 month bars']);
});

it('finds and picks a group whatever the punctuation and word order', async () => {
  const { input, onChange } = setup();
  await userEvent.type(input, '12-month-bars mhot');
  expect(optionTexts()).toEqual(['Mhot vs Onaks · 12 month bars']);

  await userEvent.click(screen.getByRole('option', { hidden: true }));
  expect(onChange).toHaveBeenCalledWith('mhot');
});

it('shows the picked group by name', () => {
  expect(setup('mhot').input).toHaveProperty('value', 'Mhot vs Onaks · 12 month bars');
});
