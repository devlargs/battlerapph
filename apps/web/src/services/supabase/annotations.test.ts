import { beforeEach, describe, expect, it, vi } from 'vitest'

type Response = { data: { id: string }[] | null; error: { code?: string; message?: string } | null }

const state = vi.hoisted(() => ({
  session: { user: { id: 'u1' } } as object | null,
  response: { data: [], error: null } as Response,
  calls: [] as Array<{ op: string; args: unknown[] }>,
  throwOnFrom: false,
}))

vi.mock('#/services/supabase/client', () => {
  const builder = {
    update: (...args: unknown[]) => {
      state.calls.push({ op: 'update', args })
      return builder
    },
    delete: (...args: unknown[]) => {
      state.calls.push({ op: 'delete', args })
      return builder
    },
    eq: (...args: unknown[]) => {
      state.calls.push({ op: 'eq', args })
      return builder
    },
    select: (...args: unknown[]) => {
      state.calls.push({ op: 'select', args })
      return Promise.resolve(state.response)
    },
  }
  return {
    callRpc: vi.fn(),
    getSupabase: () => ({
      auth: { getSession: () => Promise.resolve({ data: { session: state.session } }) },
      from: (table: string) => {
        if (state.throwOnFrom) throw new Error('offline')
        state.calls.push({ op: 'from', args: [table] })
        return builder
      },
    }),
  }
})

import { deleteAnnotation, updateAnnotation } from './annotations'

const edit = { id: 'ann_1', start: 0, end: 4, body: 'Edited' }

beforeEach(() => {
  state.session = { user: { id: 'u1' } }
  state.response = { data: [], error: null }
  state.calls = []
  state.throwOnFrom = false
})

describe('updateAnnotation', () => {
  it('saves the new span and body for that annotation', async () => {
    state.response = { data: [{ id: 'ann_1' }], error: null }
    await expect(updateAnnotation(edit)).resolves.toEqual({ ok: true })
    expect(state.calls).toEqual([
      { op: 'from', args: ['line_annotations'] },
      { op: 'update', args: [{ start_index: 0, end_index: 4, body: 'Edited' }] },
      { op: 'eq', args: ['id', 'ann_1'] },
      { op: 'select', args: ['id'] },
    ])
  })

  it('treats zero updated rows (RLS refused) as unauthorized', async () => {
    await expect(updateAnnotation(edit)).resolves.toEqual({ ok: false, reason: 'unauthorized' })
  })

  it('maps database errors', async () => {
    state.response = { data: null, error: { code: '23514', message: 'annotation_span_out_of_range' } }
    await expect(updateAnnotation(edit)).resolves.toEqual({ ok: false, reason: 'validation_error' })
  })

  it('refuses without a session and writes nothing', async () => {
    state.session = null
    await expect(updateAnnotation(edit)).resolves.toEqual({ ok: false, reason: 'unauthorized' })
    expect(state.calls).toEqual([])
  })

  it('reports a network error when the request throws', async () => {
    state.throwOnFrom = true
    await expect(updateAnnotation(edit)).resolves.toEqual({ ok: false, reason: 'network_error' })
  })
})

describe('deleteAnnotation', () => {
  it('deletes that annotation', async () => {
    state.response = { data: [{ id: 'ann_1' }], error: null }
    await expect(deleteAnnotation('ann_1')).resolves.toEqual({ ok: true })
    expect(state.calls).toEqual([
      { op: 'from', args: ['line_annotations'] },
      { op: 'delete', args: [] },
      { op: 'eq', args: ['id', 'ann_1'] },
      { op: 'select', args: ['id'] },
    ])
  })

  it('treats zero deleted rows (RLS refused) as unauthorized', async () => {
    await expect(deleteAnnotation('ann_1')).resolves.toEqual({ ok: false, reason: 'unauthorized' })
  })

  it('refuses without a session', async () => {
    state.session = null
    await expect(deleteAnnotation('ann_1')).resolves.toEqual({ ok: false, reason: 'unauthorized' })
  })
})
