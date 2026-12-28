import { useState } from 'react';
import { getDefaultZIndex, Popover, type PopoverProps } from '@mantine/core';
import classes from './ImageThumbPreview.module.css';

/** Below or above, so the name beside the picture stays readable; a side when neither has room. */
const PREVIEW_MIDDLEWARES: PopoverProps['middlewares'] = {
  shift: { padding: 8 },
  flip: { fallbackPlacements: ['top-start', 'right', 'left'] },
};

interface ImageThumbPreviewProps {
  /** The full picture, shown in the preview. */
  src: string;
  /** A smaller copy for the thumbnail; the full picture when there is none. */
  thumbSrc?: string | null;
  /** Names the picture and lets the keyboard reach it. Leave out where a name is beside it. */
  label?: string;
}

/**
 * A small picture that shows a large one on hover or focus. The preview is mounted only while it
 * shows, so a long list can have one per row. Give it a `key` when `src` can change.
 */
export function ImageThumbPreview({ src, thumbSrc, label }: ImageThumbPreviewProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [failed, setFailed] = useState(false);
  const small = thumbSrc || src;

  if (failed) {
    return null;
  }

  return (
    <span
      className={classes.thumb}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...(label ? { role: 'img', 'aria-label': label, tabIndex: 0 } : { 'aria-hidden': true })}
    >
      <img
        className={classes.picture}
        src={small}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
      {(hovered || focused) && (
        <Popover
          opened
          position="bottom-start"
          middlewares={PREVIEW_MIDDLEWARES}
          shadow="md"
          zIndex={getDefaultZIndex('max')}
        >
          <Popover.Target>
            <span className={classes.anchor} />
          </Popover.Target>
          <Popover.Dropdown className={classes.preview} p={4} data-testid="image-preview">
            <div className={classes.stack}>
              {small !== src && <img className={classes.full} src={small} alt="" />}
              <img className={classes.full} src={src} alt="" />
            </div>
          </Popover.Dropdown>
        </Popover>
      )}
    </span>
  );
}
