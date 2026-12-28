import { useEffect, useRef, useState } from 'react';
import { extractYoutubeVideoId, youtubeWatchUrl } from '@battlerapph/utils';
import { FaPen } from 'react-icons/fa6';
import { ActionIcon, Group, Input, TextInput } from '@mantine/core';
import { NOT_A_VIDEO_LINK } from '../lib/lineup';
import { BattleNameLink } from './BattleNameLink';

interface DraftVideoFieldProps {
  /** Tells the battles apart for screen readers, for example "Battle 3". */
  title: string;
  /** Shown above the video while it plays. */
  battleName: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

/** A YouTube link: a text field until it is entered, then a link that plays in the floating player. */
export function DraftVideoField({
  title,
  battleName,
  value,
  onChange,
  disabled,
}: DraftVideoFieldProps) {
  const [mode, setMode] = useState<'idle' | 'editing' | 'entered'>('idle');
  const linkRef = useRef<HTMLDivElement>(null);
  const videoId = extractYoutubeVideoId(value);
  const showsLink = Boolean(videoId) && mode !== 'editing';

  // Enter removes the field that had the focus, so the link takes it.
  useEffect(() => {
    if (mode === 'entered') linkRef.current?.querySelector('a')?.focus();
  }, [mode]);

  if (videoId && showsLink) {
    const url = youtubeWatchUrl(videoId);
    return (
      <Input.Wrapper label="YouTube link" labelElement="div" flex="1 1 220px" miw={0}>
        <Group ref={linkRef} gap={4} mih={36} wrap="nowrap">
          <BattleNameLink name={battleName || title} youtubeVideoUrls={[url]}>
            {url.replace('https://www.', '')}
          </BattleNameLink>
          <ActionIcon
            variant="subtle"
            color="gray"
            aria-label={`Change the YouTube link of ${title.toLowerCase()}`}
            disabled={disabled}
            onClick={() => setMode('editing')}
          >
            <FaPen size={12} aria-hidden />
          </ActionIcon>
        </Group>
      </Input.Wrapper>
    );
  }

  return (
    <TextInput
      label="YouTube link (optional)"
      placeholder="https://www.youtube.com/watch?v=…"
      flex="1 1 220px"
      value={value}
      disabled={disabled}
      autoFocus={mode === 'editing'}
      error={mode !== 'editing' && value.trim() ? NOT_A_VIDEO_LINK : undefined}
      onChange={(e) => {
        setMode('editing');
        onChange(e.currentTarget.value);
      }}
      onBlur={() => setMode('idle')}
      onKeyDown={(e) => {
        if (e.key !== 'Enter') return;
        // Otherwise the same key press would also click the link that gets the focus.
        e.preventDefault();
        setMode('entered');
      }}
    />
  );
}
