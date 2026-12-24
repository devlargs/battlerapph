import { Suspense } from 'react'
import { renderToReadableStream } from 'react-dom/server.edge'
import { describe, expect, it } from 'vitest'
import { isFailedRender } from './failed-render'

async function render(child: React.ReactNode) {
  const stream = await renderToReadableStream(
    <main>
      <Suspense fallback={null}>{child}</Suspense>
    </main>,
    { onError: () => undefined },
  )
  await stream.allReady
  return new Response(stream).text()
}

function Broken(): React.ReactNode {
  throw new Error('boom')
}

async function BrokenLater(): Promise<React.ReactNode> {
  await new Promise((resolve) => setTimeout(resolve, 5))
  throw new Error('boom')
}

describe('isFailedRender', () => {
  it('accepts a page that rendered', async () => {
    expect(isFailedRender(await render(<p>Loonie vs Tipsy D</p>))).toBe(false)
  })

  it('spots a page whose content threw while rendering', async () => {
    expect(isFailedRender(await render(<Broken />))).toBe(true)
  })

  it('spots content that failed after the rest of the page was sent', async () => {
    const stream = await renderToReadableStream(
      <main>
        <Suspense fallback={null}>
          <BrokenLater />
        </Suspense>
      </main>,
      { onError: () => undefined },
    )
    expect(isFailedRender(await new Response(stream).text())).toBe(true)
  })
})
