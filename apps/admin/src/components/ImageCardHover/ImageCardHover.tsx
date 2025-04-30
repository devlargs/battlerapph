import { FC } from 'react';
import { HoverCard, Image } from '@mantine/core';

type ImageCardHoverProps = {
  src: string;
  boxSize?: number;
  width?: number;
};

export const ImageCardHover: FC<ImageCardHoverProps> = ({ boxSize = 20, src, width = 280 }) => (
  <HoverCard width={width} shadow="md">
    <HoverCard.Target>
      <Image src={src} style={{ cursor: 'pointer', width: `${boxSize}px` }} h={`${boxSize}px`} />
    </HoverCard.Target>
    <HoverCard.Dropdown>
      <Image src={src} />
    </HoverCard.Dropdown>
  </HoverCard>
);
