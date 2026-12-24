// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { UserAvatar } from './UserAvatar'

afterEach(cleanup)

it('shows the profile picture when there is one', () => {
  const { container } = render(<UserAvatar image="https://example.com/me.jpg" initials="RL" />)

  expect(container.querySelector('img')?.getAttribute('src')).toBe('https://example.com/me.jpg')
  expect(container.textContent).toBe('')
})

it('shows the initials when there is no picture', () => {
  const { container } = render(<UserAvatar image={null} initials="RL" />)

  expect(container.querySelector('img')).toBeNull()
  expect(container.textContent).toBe('RL')
})

it('falls back to the initials when the picture cannot be loaded', () => {
  const { container } = render(<UserAvatar image="https://example.com/gone.jpg" initials="F" />)

  fireEvent.error(container.querySelector('img') as HTMLImageElement)

  expect(container.querySelector('img')).toBeNull()
  expect(container.textContent).toBe('F')
})
