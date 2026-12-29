import { memo } from 'react';
import { FaXmark } from 'react-icons/fa6';
import { ActionIcon, Box, Flex, Stack, Switch, Text, TextInput } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { LeagueSelect } from '@/components/@lib/select/LeagueSelect/LeagueSelect';
import { LocationSelect } from '@/components/@lib/select/LocationSelect/LocationSelect';
import { CreatedMark, LeavingRow } from '@/components/LeavingRow/LeavingRow';
import { DATE_FORMAT } from '@/constants/formats';
import { parseEventDate } from '@/utils/eventDate';
import { eventDraftIssues, type EventDraft } from '../lib/eventDrafts';
import { useAddEvents } from '../store/useAddEvents';

interface DraftEventRowProps {
  draft: EventDraft;
  number: number;
  repeatedName: boolean;
  /** Missing fields are pointed out only after a save was tried. */
  showIssues: boolean;
  disabled: boolean;
  /** The event is saved and its row is on the way out of the list. */
  created: boolean;
}

export const DraftEventRow = memo(
  ({ draft, number, repeatedName, showIssues, disabled, created }: DraftEventRowProps) => {
    const leagueId = useAddEvents((e) => e.leagueId);
    const updateDraft = useAddEvents((e) => e.updateDraft);
    const removeDraft = useAddEvents((e) => e.removeDraft);
    const update = (changes: Partial<EventDraft>) => updateDraft(draft.key, changes);

    const issues = showIssues ? eventDraftIssues(draft, leagueId) : {};
    const title = `Event ${number}`;

    return (
      <LeavingRow label={title} created={created}>
        <Flex gap="sm" align="flex-start">
          <Text size="sm" c="dimmed" w={20} lh="36px" ta="right" aria-hidden>
            {number}
          </Text>
          <Stack gap="sm" flex={1} miw={0}>
            <Flex gap="sm" wrap="wrap" align="flex-start">
              <TextInput
                label="Name"
                required
                flex="2 1 220px"
                value={draft.name}
                disabled={disabled}
                error={
                  issues.name ??
                  (repeatedName ? 'Another event in this list has this name' : undefined)
                }
                onChange={(e) => update({ name: e.currentTarget.value })}
              />
              <DateInput
                label="Date"
                clearable
                flex="1 1 150px"
                placeholder="Dec 14, 2024"
                valueFormat={DATE_FORMAT}
                dateParser={parseEventDate}
                value={draft.date}
                disabled={disabled}
                onChange={(date) => update({ date })}
              />
            </Flex>
            <Flex gap="sm" wrap="wrap" align="flex-start">
              <Box flex="1 1 180px" miw={0}>
                <LeagueSelect
                  name={`event-${draft.key}-league`}
                  required
                  disabled={disabled}
                  value={draft.leagueId ?? leagueId}
                  onChange={(value) => update({ leagueId: value || null })}
                  onBlur={() => {}}
                  error={issues.league}
                />
              </Box>
              <Box flex="1 1 220px" miw={0}>
                <LocationSelect
                  name={`event-${draft.key}-location`}
                  required={false}
                  error={undefined}
                  placeholder="Optional"
                  disabled={disabled}
                  value={draft.locationId}
                  onChange={(value) => update({ locationId: value ?? '' })}
                  onBlur={() => {}}
                />
              </Box>
              <TextInput
                label="Picture link"
                placeholder="Optional"
                flex="1 1 220px"
                value={draft.imageUrl}
                disabled={disabled}
                error={issues.imageUrl}
                onChange={(e) => update({ imageUrl: e.currentTarget.value })}
              />
            </Flex>
            <TextInput
              label="Video playlist"
              placeholder="Optional: https://www.youtube.com/playlist?list=…"
              value={draft.playlistUrl}
              disabled={disabled}
              error={issues.playlistUrl}
              onChange={(e) => update({ playlistUrl: e.currentTarget.value })}
            />
            <Switch
              w="fit-content"
              label="Date is an estimate"
              checked={draft.isEstimate}
              disabled={disabled}
              onChange={(e) => update({ isEstimate: e.currentTarget.checked })}
            />
            {draft.saveError && (
              <Text size="sm" c="red" role="alert">
                Not saved: {draft.saveError}
              </Text>
            )}
          </Stack>
          {created ? (
            <CreatedMark />
          ) : (
            <ActionIcon
              variant="subtle"
              color="gray"
              size={36}
              aria-label={`Remove event ${number}`}
              disabled={disabled}
              onClick={() => removeDraft(draft.key)}
            >
              <FaXmark aria-hidden />
            </ActionIcon>
          )}
        </Flex>
      </LeavingRow>
    );
  }
);
