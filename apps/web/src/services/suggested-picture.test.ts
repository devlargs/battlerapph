import { expect, it } from 'vitest'
import { centredSquare } from './suggested-picture'

it('crops a wide and a tall picture to the square in the middle', () => {
  expect(centredSquare({ width: 1000, height: 600 })).toMatchObject({ x: 200, y: 0, width: 600, height: 600 })
  expect(centredSquare({ width: 600, height: 1000 })).toMatchObject({ x: 0, y: 200, width: 600, height: 600 })
})
