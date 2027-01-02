import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test-utils';
import { AsyncSelect } from './AsyncSelect';

const data = [
  { value: 'a', label: 'Tondo Court' },
  { value: 'b', label: 'Quiapo Hall' },
];

const label = (search: string) => (search ? `Add "${search}"` : 'Add new');

function setup(value = '') {
  const onChange = vi.fn();
  const onCreate = vi.fn();
  render(
    <AsyncSelect
      name="venue"
      label="Venue"
      required={false}
      error={undefined}
      onBlur={() => {}}
      value={value}
      onChange={onChange}
      data={data}
      createOption={{ label, onCreate }}
    />
  );
  const input = screen.getByRole('textbox', { name: 'Venue' });
  return { onChange, onCreate, input };
}

const optionTexts = () =>
  screen.getAllByRole('option', { hidden: true }).map((option) => option.textContent);

describe('AsyncSelect create option', () => {
  it('names the typed text when nothing matches and never passes it to onChange', async () => {
    const { onChange, onCreate, input } = setup();
    await userEvent.type(input, 'Lugar Uno');
    expect(optionTexts()).toEqual(['Add "Lugar Uno"']);

    await userEvent.click(screen.getByRole('option', { name: 'Add "Lugar Uno"', hidden: true }));
    expect(onCreate).toHaveBeenCalledWith('Lugar Uno');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps matching options and does not repeat an exact name', async () => {
    const { input } = setup();
    await userEvent.type(input, 'tondo court');
    expect(optionTexts()).toEqual(['Tondo Court', 'Add new']);
  });

  it('still picks real options', async () => {
    const { onChange, input } = setup();
    await userEvent.click(input);
    await userEvent.click(screen.getByRole('option', { name: 'Quiapo Hall', hidden: true }));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});
