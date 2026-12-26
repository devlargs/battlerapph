import { Fragment, memo } from 'react';
import { BATTLE_TYPES, battleTypeLabel, type BattleType } from '@battlerapph/utils';
import { FaXmark } from 'react-icons/fa6';
import {
  ActionIcon,
  Chip,
  Flex,
  Group,
  Input,
  Paper,
  Select,
  Stack,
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
} from '../lib/lineup';
import { useAddBattles } from '../store/useAddBattles';

const FORMATS = BATTLE_TYPES.map((type) => ({ value: type, label: battleTypeLabel(type) }));

interface DraftBattleRowProps {
  draft: DraftBattle;
  number: number;
  emcees: ComboboxItem[];
  findEmcee: FindEmcee;
  /** False until the emcees are loaded, so no name is called unknown too early. */
  emceesReady: boolean;
  repeatedName: boolean;
  /** Missing fields are pointed out only after a save was tried. */
  showIssues: boolean;
  disabled: boolean;
}

export const DraftBattleRow = memo(
  ({
    draft,
    number,
    emcees,
    findEmcee,
    emceesReady,
    repeatedName,
    showIssues,
    disabled,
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
      <Paper withBorder p="sm" role="group" aria-label={title}>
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
                    const unknown = emceesReady && !emcee && Boolean(slot.typed);
                    return (
                      <Select
                        key={slotIndex}
                        aria-label={`${title} emcee ${slotIndex + 1}`}
                        placeholder={slot.typed || 'Emcee'}
                        data={emcees}
                        value={emcee?.id ?? null}
                        onChange={(value) => setEmcee(slotIndex, value)}
                        searchable
                        limit={50}
                        nothingFoundMessage="No emcee found"
                        w={190}
                        disabled={disabled}
                        error={
                          unknown
                            ? `“${slot.typed}” not matched. Pick the emcee`
                            : Boolean(issues.emcees && !emcee)
                        }
                      />
                    );
                  })}
                </Fragment>
              ))}
            </Group>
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
                  {[...labels.map((label, index) => [String(index), label]), [PROMO, 'Promo']].map(
                    ([value, label]) => (
                      <Chip
                        key={value}
                        value={value}
                        name={`winner-${draft.key}`}
                        color={value === PROMO ? 'gray' : 'green'}
                        disabled={disabled}
                      >
                        {label || `Side ${Number(value) + 1}`}
                      </Chip>
                    )
                  )}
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
            <TextInput
              label="YouTube link (optional)"
              placeholder="https://www.youtube.com/watch?v=…"
              flex="1 1 220px"
              value={draft.youtubeUrl}
              disabled={disabled}
              error={issues.youtubeUrl}
              onChange={(e) => update({ youtubeUrl: e.currentTarget.value })}
            />
          </Flex>

          {(issues.emcees || draft.saveError) && (
            <Text size="sm" c="red" pl={32} role="alert">
              {draft.saveError ? `Not saved: ${draft.saveError}` : issues.emcees}
            </Text>
          )}
        </Stack>
      </Paper>
    );
  }
);
