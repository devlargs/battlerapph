import { describe, expect, it } from 'vitest'

import { annotationWriteFailure } from './annotation-errors'

describe('annotationWriteFailure', () => {
  it('maps the hourly limit to rate_limited', () => {
    expect(annotationWriteFailure({ code: '54000', message: 'annotation_hourly_limit' })).toBe('rate_limited')
  })

  it('maps the total limit to limit_reached', () => {
    expect(annotationWriteFailure({ code: '54000', message: 'annotation_total_limit' })).toBe('limit_reached')
  })

  it('maps a missing line or out-of-range span to validation_error', () => {
    expect(annotationWriteFailure({ code: '23514', message: 'annotation_line_not_found' })).toBe('validation_error')
    expect(annotationWriteFailure({ code: '23514', message: 'annotation_span_out_of_range' })).toBe('validation_error')
    expect(annotationWriteFailure({ code: '23503' })).toBe('validation_error')
  })

  it('maps a permission error to unauthorized', () => {
    expect(annotationWriteFailure({ code: '42501' })).toBe('unauthorized')
  })

  it('treats anything else as a network error', () => {
    expect(annotationWriteFailure({ code: 'PGRST301', message: 'boom' })).toBe('network_error')
    expect(annotationWriteFailure({})).toBe('network_error')
  })
})
