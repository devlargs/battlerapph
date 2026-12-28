import { Fragment, memo } from 'react';
import { BATTLE_TYPES, battleTypeLabel, type BattleType } from '@battlerapph/utils';
import { FaCheck, FaXmark } from 'react-icons/fa6';
import {
  ActionIcon,
  Button,
  Chip,
  Flex,
  Group,
  Input,
  Paper,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
  type ComboboxItem,
} from '@mantine/core';
import {
  draftIssues,
  draftName,
  PROMO,
  resizeSlots,
  sideLabels,
  sideSlots,
  type DraftBattle,
  type FindEmcee,
  type MatchEmcees,
} from '../lib/lineup';
import { useAddBattles } from '../store/useAddBattles';
import { DraftVideoField } from './DraftVideoField';
import classes from './DraftBattleRow.module.css';

const FORMATS = BATTLE_TYPES.map((type) => ({ value: type, label: battleTypeLabel(type) }));

interface DraftBattleRowProps {
  draft: DraftBattle;
  number: number;
  emcees: ComboboxItem[];
  findEmcee: FindEmcee;
  matchEmcees: MatchEmcees;
  /** The name being added to the emcees; only one is added at a time. */
  addingEmcee: string | null;
  onAddEmcee: (alias: string) => void;
  /** False until the emcees are loaded, so no name is called unknown too early. */
  emceesReady: boolean;
  repeatedName: boolean;
  /** False while another battle is the main event. */
  offersMainEvent: boolean;
  /** The event's main event on the site, which this battle would replace. */
  currentMainEvent?: string;
  /** Missing fields are pointed out only after a save was tried. */
  showIssues: boolean;
  disabled: boolean;
  /** The battle is saved and its row is on the way out of the list. */
  created: boolean;
}

export const DraftBattleRow = memo(
  ({
    draft,
    number,
    emcees,
    findEmcee,
    matchEmcees,
    addingEmcee,
    onAddEmcee,
    emceesReady,
    repeatedName,
    offersMainEvent,
    currentMainEvent,
    showIssues,
    disabled,
    created,
  }: DraftBattleRowProps) => {
    const updateDraft = useAddBattles((e) => e.updateDraft);
    const removeDraft = useAddBattles((e) => e.removeDraft);
    const update = (changes: Partial<DraftBattle>) => updateDraft(draft.key, changes);

    const issues = showIssues ? draftIssues(draft, findEmcee) : {};
    const labels = sideLabels(draft, findEmcee);
    const title = `Battle ${number}`;

    const setEmcee = (slotIndex: number, emceeId: string | null) =>
      update({
        slots: draft.slots.map((slot, index) =>
          index === slotIndex ? { emceeId, typed: '' } : slot
        ),
      });

    return (
      <div className={classes.slot} data-created={created || undefined}>
        <div className={classes.clip}>
          <Paper withBorder p="sm" role="group" aria-label={title} className={classes.row}>
            <Stack gap="sm">
              <Flex gap="sm" align="flex-start">
                <Text size="sm" c="dimmed" w={20} lh="36px" ta="right" aria-hidden>
                  {number}
                </Text>
                <Group gap="xs" align="flex-start" flex={1} miw={0}>
                  <Select
                    aria-label={`${title} format`}
                    data={FORMATS}
                    value={draft.type}
                    w={130}
                    allowDeselect={false}
                    disabled={disabled}
                    onChange={(value) => {
                      const type = value as BattleType;
                      update({ type, slots: resizeSlots(type, draft.slots), winner: null });
                    }}
                  />
                  {sideSlots(draft.type).map((side, sideIndex) => (
                    <Fragment key={sideIndex}>
                      {sideIndex > 0 && (
                        <Text size="sm" c="dimmed" lh="36px">
                          vs
                        </Text>
                      )}
                      {side.map((slotIndex) => {
                        const slot = draft.slots[slotIndex];
                        const emcee = findEmcee(slot);
                        const unmatched = emceesReady && !emcee && Boolean(slot.typed);
                        const unknown = unmatched && matchEmcees(slot).length === 0;
                        return (
                          <Stack key={slotIndex} gap={6} w={190} align="flex-start">
                            <Select
                              aria-label={`${title} emcee ${slotIndex + 1}`}
                              placeholder={slot.typed || 'Emcee'}
                              data={emcees}
                              value={emcee?.id ?? null}
                              onChange={(value) => setEmcee(slotIndex, value)}
                              searchable
                              w="100%"
                              limit={50}
                              nothingFoundMessage="No emcee found"
                              disabled={disabled}
                              error={
                                unmatched
                                  ? unknown
                                    ? `“${slot.typed}” not matched. Pick the emcee`
                                    : `“${slot.typed}” fits several emcees. Pick one`
                                  : Boolean(issues.emcees && !emcee)
                              }
                            />
                            {unknown && (
                              <Button
                                size="compact-xs"
                                variant="light"
                                aria-label={`Add Emcee ${slot.typed}`}
                                loading={addingEmcee === slot.typed}
                                disabled={disabled || addingEmcee !== null}
                                onClick={() => onAddEmcee(slot.typed)}
                              >
                                Add Emcee
                              </Button>
                            )}
                          </Stack>
                        );
                      })}
                    </Fragment>
                  ))}
                </Group>
                {created ? (
                  <Group gap={6} h={36} px="xs" wrap="nowrap" c="green" className={classes.created}>
                    <FaCheck aria-hidden />
                    <Text size="sm" fw={500}>
                      Created
                    </Text>
                  </Group>
                ) : (
                  <ActionIcon
                    variant="subtle"
                    color="gray"
                    size={36}
                    aria-label={`Remove battle ${number}`}
                    disabled={disabled}
                    onClick={() => removeDraft(draft.key)}
                  >
                    <FaXmark aria-hidden />
                  </ActionIcon>
                )}
              </Flex>

              <Flex gap="md" wrap="wrap" align="flex-start" pl={32}>
                <Input.Wrapper
                  label="Winner"
                  labelElement="div"
                  error={issues.winner}
                  miw={{ base: 0, md: 350 }}
                >
                  <Chip.Group
                    multiple={false}
                    value={draft.winner}
                    onChange={(winner) => update({ winner })}
                  >
                    <Group
                      gap="xs"
                      mih={36}
                      role="radiogroup"
                      aria-label={`${title} winner`}
                      mb={issues.winner ? 4 : 0}
                    >
                      {[
                        ...labels.map((label, index) => [String(index), label]),
                        [PROMO, 'Promo'],
                      ].map(([value, label]) => (
                        <Chip
                          key={value}
                          value={value}
                          name={`winner-${draft.key}`}
                          color={value === PROMO ? 'gray' : 'green'}
                          disabled={disabled}
                        >
                          {label || `Side ${Number(value) + 1}`}
                        </Chip>
                      ))}
                    </Group>
                  </Chip.Group>
                </Input.Wrapper>
                <TextInput
                  label="Battle name"
                  flex="1 1 220px"
                  value={draftName(draft, findEmcee)}
                  disabled={disabled}
                  error={
                    issues.name ??
                    (repeatedName ? 'Another battle in this list has this name' : undefined)
                  }
                  onChange={(e) => update({ name: e.currentTarget.value })}
                  // An emptied name follows the lineup again.
                  onBlur={() => draft.name !== null && !draft.name.trim() && update({ name: null })}
                />
                <DraftVideoField
                  title={title}
                  battleName={draftName(draft, findEmcee)}
                  value={draft.youtubeUrl}
                  disabled={disabled}
                  onChange={(youtubeUrl) => update({ youtubeUrl })}
                />
              </Flex>

              {(offersMainEvent || draft.isMainEvent) && (
                <Switch
                  ml={32}
                  w="fit-content"
                  label="Main event"
                  description={
                    draft.isMainEvent && currentMainEvent
                      ? `Replaces ${currentMainEvent}`
                      : undefined
                  }
                  checked={draft.isMainEvent}
                  disabled={disabled}
                  onChange={(e) => update({ isMainEvent: e.currentTarget.checked })}
                />
              )}

              {(issues.emcees || draft.saveError) && (
                <Text size="sm" c="red" pl={32} role="alert">
                  {draft.saveError ? `Not saved: ${draft.saveError}` : issues.emcees}
                </Text>
              )}
            </Stack>
          </Paper>
        </div>
      </div>
    );
  }
);
