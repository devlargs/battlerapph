import { formatNumber } from 'largs-utils';
import { Box, Tooltip } from '@mantine/core';

const exactCount = new Intl.NumberFormat('en-US');

/** Short YouTube view count ("4.3m") with the exact one ("4,321,321") on hover. */
export function YoutubeViews({ views }: { views?: number | null }) {
  const count = views ?? 0;

  return (
    <Tooltip
      label={exactCount.format(count)}
      position="top-start"
      withArrow
      events={{ hover: true, focus: false, touch: true }}
    >
      <Box>{formatNumber(count)}</Box>
    </Tooltip>
  );
}
