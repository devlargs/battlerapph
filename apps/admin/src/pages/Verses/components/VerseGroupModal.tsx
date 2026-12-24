import { useEffect, useState } from 'react';
import {
  Button,
  Group,
  Modal,
  MultiSelect,
  NumberInput,
  Select,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core';
import {
  useTechniqueOptions,
  withSelectedTechniqueOptions,
} from '@/pages/Verses/lib/useTechniqueOptions';
import { createVerseGroupId, type EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import { toRoundOptions } from '@/pages/Verses/lib/verse-rounds';

type VerseGroupModalProps = {
  opened: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  speakerOptions: { value: string; label: string }[];
  roundOptions: { value: string; label: string }[];
  group?: EditableVerseGroup;
  startLineId?: number;
  endLineId?: number;
  defaultSpeaker?: string;
  defaultRoundNumber?: number;
  selectedLineCount?: number;
  startDisplayIndex?: number;
  endDisplayIndex?: number;
  onSave: (group: EditableVerseGroup) => void;
};

export function VerseGroupModal({
  opened,
  onClose,
  mode,
  speakerOptions,
  roundOptions,
  group,
  startLineId = 0,
  endLineId = 0,
  defaultSpeaker = '',
  defaultRoundNumber = 1,
  selectedLineCount = 0,
  startDisplayIndex = 0,
  endDisplayIndex = 0,
  onSave,
}: VerseGroupModalProps) {
  const [speaker, setSpeaker] = useState(defaultSpeaker);
  const [roundNumber, setRoundNumber] = useState(defaultRoundNumber);
  const [lineStartId, setLineStartId] = useState(startLineId);
  const [lineEndId, setLineEndId] = useState(endLineId);
  const [label, setLabel] = useState('');
  const [explanation, setExplanation] = useState('');
  const [techniques, setTechniques] = useState<string[]>([]);
  const { options: techniqueOptions } = useTechniqueOptions();

  useEffect(() => {
    if (!opened) {
      return;
    }

    if (mode === 'edit' && group) {
      setSpeaker(group.speaker);
      setRoundNumber(group.roundNumber);
      setLineStartId(group.startLineId);
      setLineEndId(group.endLineId);
      setLabel(group.label);
      setExplanation(group.explanation);
      setTechniques(group.techniques);
      return;
    }

    setSpeaker(defaultSpeaker);
    setRoundNumber(defaultRoundNumber);
    setLineStartId(startLineId);
    setLineEndId(endLineId);
    setLabel('');
    setExplanation('');
    setTechniques([]);
  }, [opened, mode, group, defaultSpeaker, defaultRoundNumber, startLineId, endLineId]);

  const handleSave = () => {
    if (!label.trim() || !speaker.trim()) {
      return;
    }

    onSave({
      id: mode === 'edit' && group ? group.id : createVerseGroupId(),
      roundNumber,
      speaker: speaker.trim(),
      startLineId: lineStartId,
      endLineId: lineEndId,
      label: label.trim(),
      explanation: explanation.trim(),
      techniques,
    });
    onClose();
  };

  const isValidRange = lineStartId <= lineEndId;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={mode === 'create' ? 'Create verse group' : 'Edit verse group'}
      size="md"
    >
      <Stack gap="md">
        {mode === 'create' ? (
          <Text size="sm" c="dimmed">
            Grouping {selectedLineCount} consecutive lines (
            {String(startDisplayIndex).padStart(2, '0')}–{String(endDisplayIndex).padStart(2, '0')},
            IDs {startLineId}–{endLineId})
          </Text>
        ) : null}

        <Group grow>
          <Select
            label="Speaker"
            data={speakerOptions}
            value={speaker || null}
            searchable
            onChange={(value) => setSpeaker(value ?? '')}
          />
          <Select
            label="Round"
            data={
              roundOptions.some((option) => option.value === String(roundNumber))
                ? roundOptions
                : [...roundOptions, ...toRoundOptions([roundNumber])]
            }
            value={String(roundNumber)}
            allowDeselect={false}
            onChange={(value) => {
              if (value) {
                setRoundNumber(Number(value));
              }
            }}
          />
        </Group>

        {mode === 'edit' ? (
          <Group grow>
            <NumberInput
              label="Start line ID"
              min={0}
              value={lineStartId}
              onChange={(value) => setLineStartId(typeof value === 'number' ? value : 0)}
            />
            <NumberInput
              label="End line ID"
              min={0}
              value={lineEndId}
              onChange={(value) => setLineEndId(typeof value === 'number' ? value : 0)}
            />
          </Group>
        ) : null}

        <TextInput
          label="Label"
          placeholder="e.g. Internal multi rhyme scheme"
          value={label}
          onChange={(event) => setLabel(event.currentTarget.value)}
          required
        />

        <Textarea
          label="Explanation"
          placeholder="Breakdown of the wordplay or scheme..."
          minRows={3}
          autosize
          value={explanation}
          onChange={(event) => setExplanation(event.currentTarget.value)}
        />

        <MultiSelect
          label="Techniques"
          data={withSelectedTechniqueOptions(techniqueOptions, techniques)}
          value={techniques}
          searchable
          clearable
          onChange={(value) => setTechniques(value)}
        />

        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!label.trim() || !speaker.trim() || !isValidRange}>
            {mode === 'create' ? 'Create group' : 'Save changes'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
