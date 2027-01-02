import { renderHook } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { EditableVerseReference } from '@/pages/Verses/lib/references';
import { createEmptyVerseGroup } from '@/pages/Verses/lib/verse-groups';
import { useVerseGroupNameOf } from './useVerseGroupNameOf';

const queryOptions = vi.fn();

vi.mock('@/api/battles', () => ({
  useVerseGroupNamesQuery: (options: { enabled: boolean }) => {
    queryOptions(options);
    return {
      data: options.enabled
        ? [{ id: 'mhot', battleName: 'Mhot vs Onaks', label: '12 month bars' }]
        : undefined,
    };
  },
}));

const local = { ...createEmptyVerseGroup('GL'), id: 'local', label: 'Own scheme' };
const to = (targetVerseGroupId: string): EditableVerseReference => ({
  id: 'r',
  scope: 'highlight',
  kind: 'highlight-verse-group',
  targetVerseGroupId,
});

beforeEach(() => queryOptions.mockClear());

it('names a group of another battle with its battle', () => {
  const { result } = renderHook(() => useVerseGroupNameOf([local], [to('mhot')]));
  expect(result.current('mhot')).toBe('Mhot vs Onaks · 12 month bars');
  expect(result.current('gone')).toBe('Verse group');
});

it('loads nothing for groups of the open battle', () => {
  const { result } = renderHook(() => useVerseGroupNameOf([local], [to('local')]));
  expect(result.current('local')).toBe('Own scheme');
  expect(queryOptions).toHaveBeenCalledWith({ enabled: false });
});
