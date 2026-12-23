import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test-utils';
import { AsyncMultiSelect } from './AsyncMultiSelect';

const base = {
  name: 'emcees',
  required: false,
  error: undefined,
  onBlur: () => {},
  onChange: () => {},
};

describe('AsyncMultiSelect', () => {
  it('shows a loading state instead of raw ids while selected names load', () => {
    render(
      <AsyncMultiSelect {...base} label="Emcee" value={['emc_1', 'emc_2']} data={[]} resolving />
    );

    expect(screen.queryByText('emc_1')).toBeNull();
    expect(screen.queryByText('emc_2')).toBeNull();
    expect(screen.getByPlaceholderText('Loading…')).toBeDisabled();
  });

  it('shows names right away when they are already known', () => {
    render(
      <AsyncMultiSelect
        {...base}
        label="Emcee"
        value={['emc_1']}
        data={[{ value: 'emc_1', label: 'Apoc' }]}
        resolving
      />
    );

    expect(screen.getAllByText('Apoc').length).toBeGreaterThan(0);
    expect(screen.queryByPlaceholderText('Loading…')).toBeNull();
  });

  it('shows the names once they load', () => {
    const { rerender } = render(
      <AsyncMultiSelect {...base} value={['emc_1']} data={[]} resolving />
    );

    rerender(
      <AsyncMultiSelect
        {...base}
        value={['emc_1']}
        data={[{ value: 'emc_1', label: 'Apoc' }]}
        resolving={false}
      />
    );

    expect(screen.getAllByText('Apoc').length).toBeGreaterThan(0);
    expect(screen.queryByText('emc_1')).toBeNull();
  });
});
