import { useState } from 'react'

import { suggestedPictureUrl } from '@battlerapph/data'
import { Img } from '#/components/ui/Img'
import { useApiQuery } from '#/utils/query-helpers'

export function SuggestedPicture({ content, name }: { content: string; name: string }) {
  const [hasFailed, setHasFailed] = useState(false)
  const { data: url, isError } = useApiQuery({
    queryKey: ['suggested-picture', content],
    queryFn: () => suggestedPictureUrl(content),
  })

  if (isError || hasFailed) {
    return <p className="mt-3 text-sm text-fg-subtle">This picture can no longer be shown.</p>
  }

  return (
    <div className="mt-3 aspect-square w-32 overflow-hidden border border-line bg-bg-inset">
      {url ? (
        <Img
          src={url}
          alt={`Picture you suggested for ${name}`}
          width={256}
          height={256}
          onError={() => setHasFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : null}
    </div>
  )
}
