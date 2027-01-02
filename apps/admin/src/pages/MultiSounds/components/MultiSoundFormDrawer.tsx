import { useState } from 'react';
import { Alert, Button, Drawer, Stack, Textarea, TextInput } from '@mantine/core';
import { useSaveMultiSound } from '@/api/multiSounds';
import { getEntryProblem, parseSounds, readSyllables } from '@/pages/Verses/lib/multis';
import { parseHyphenPhrase } from '@/pages/Verses/lib/rhyme-tags';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useMultiSound, type UpdateMultiSoundFormInput } from '../store/useMultiSound';

function MultiSoundForm({
  initialValues,
  onDone,
}: {
  initialValues: UpdateMultiSoundFormInput;
  onDone: () => void;
}) {
  const { mutate: save, isPending: isSaving } = useSaveMultiSound();
  const setPage = useMultiSound((e) => e.setPage);
  const [values, setValues] = useState(initialValues);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const isNew = !initialValues.id;
  const entry = {
    phrase: values.phrase,
    syllables: parseHyphenPhrase(values.syllables),
    sounds: parseSounds(values.sounds),
  };
  const problem = getEntryProblem(entry);
  const guess = readSyllables(values.phrase);

  const change =
    (field: keyof UpdateMultiSoundFormInput) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues({ ...values, [field]: event.currentTarget.value });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setHasSubmitted(true);
        if (problem) {
          return;
        }
        save(
          { id: initialValues.id || undefined, input: { ...entry, note: values.note } },
          {
            onSuccess: () => {
              if (isNew) {
                setPage(1);
              }
              showSuccessToast(`Multi Sound ${isNew ? 'created' : 'updated'} successfully`);
              onDone();
            },
            onError: (error) => handleApiError(error),
          }
        );
      }}
    >
      <Stack gap="md">
        <TextInput
          label="Word or phrase"
          placeholder="blades of chaos"
          required
          disabled={isSaving}
          value={values.phrase}
          onChange={change('phrase')}
        />
        <TextInput
          label="Syllables"
          description="As you hear them, with a hyphen between each."
          placeholder={guess.map(({ word }) => word).join('-') || 'blades-of-cha-os'}
          required
          disabled={isSaving}
          value={values.syllables}
          onChange={change('syllables')}
        />
        <TextInput
          label="Sounds like"
          description="One vowel per syllable: A, E, I, O or U."
          placeholder={guess.map(({ sound }) => sound).join('-') || 'E-O-E-O'}
          required
          disabled={isSaving}
          value={values.sounds}
          onChange={change('sounds')}
        />
        <Textarea
          label="Note"
          autosize
          disabled={isSaving}
          value={values.note}
          onChange={change('note')}
        />
        {hasSubmitted && problem ? (
          <Alert color="red" variant="light" role="alert">
            {problem}
          </Alert>
        ) : null}
        <Button type="submit" loading={isSaving}>
          {isNew ? 'Create' : 'Update'} Multi Sound
        </Button>
      </Stack>
    </form>
  );
}

export function MultiSoundFormDrawer() {
  const opened = useMultiSound((e) => e.openDrawer);
  const drawerType = useMultiSound((e) => e.drawerType);
  const initialValues = useMultiSound((e) => e.updateFormValues);
  const reset = useMultiSound((e) => e.resetMultiSoundStore);

  return (
    <Drawer
      opened={opened}
      onClose={reset}
      title={`${drawerType === 'create' ? 'Create' : 'Update'} Multi Sound`}
      position="right"
    >
      <MultiSoundForm key={initialValues.id} initialValues={initialValues} onDone={reset} />
    </Drawer>
  );
}
