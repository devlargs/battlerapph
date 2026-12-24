import { useEffect, useState } from 'react';
import { battleTypeLabel } from '@battlerapph/utils';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, Select, Switch, TextInput } from '@mantine/core';
import { YearPickerInput } from '@mantine/dates';
import { useSaveTournament } from '@/api/tournaments';
import { LeagueSelect } from '@/components/@lib/select/LeagueSelect/LeagueSelect';
import ImageSource from '@/components/ImageSource';
import type { UploadedImage } from '@/lib/images';
import type { BattleType } from '@/types/database';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { validateUrl } from '@/utils/validateUrl';
import { TOURNAMENT_SIZES, TOURNAMENT_TYPES } from '../lib/bracket';
import { useTournament } from '../store/useTournament';

type TournamentFormValues = {
  name: string;
  league: string;
  type: BattleType;
  size: string;
  yearCommenced: string;
  imageSource: string;
  isComplete: boolean;
};

const TYPE_OPTIONS = TOURNAMENT_TYPES.map((type) => ({
  value: type,
  label: battleTypeLabel(type),
}));
const SIZE_OPTIONS = TOURNAMENT_SIZES.map((size) => ({
  value: String(size),
  label: `${size} entrants`,
}));

const toYear = (value: string) => (value ? Number(value) : null);

export function TournamentFormDrawer() {
  const { mutateAsync: saveTournamentAsync, isPending: isSubmitting } = useSaveTournament();

  const opened = useTournament((t) => t.openDrawer);
  const drawerType = useTournament((t) => t.drawerType);
  const reset = useTournament((t) => t.resetTournamentStore);
  const current = useTournament((t) => t.updateTournamentFormValues);
  const setPage = useTournament((t) => t.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);

  const isCreate = drawerType === 'create';
  const drawerTitle = `${isCreate ? 'Create' : 'Update'} Tournament`;

  const getInitialValues = (): TournamentFormValues =>
    isCreate
      ? {
          name: '',
          league: '',
          type: 'ONE_VS_ONE',
          size: '16',
          yearCommenced: '',
          imageSource: '',
          isComplete: false,
        }
      : {
          name: current.name,
          league: current.league,
          type: current.type,
          size: String(current.size),
          yearCommenced: current.yearCommenced ? String(current.yearCommenced) : '',
          imageSource: current.imageSource,
          isComplete: current.isComplete,
        };

  const onDrawerClose = () => {
    reset();
    setUploadedImage(null);
  };

  const submit = async (values: TournamentFormValues) => {
    if (isCreate) {
      await saveTournamentAsync(
        {
          input: {
            name: values.name,
            leagueId: values.league,
            type: values.type,
            size: Number(values.size),
            isComplete: values.isComplete,
            yearCommenced: toYear(values.yearCommenced),
          },
          image: { imageSource: values.imageSource, uploaded: uploadedImage },
        },
        {
          onSuccess: () => {
            setPage(1);
            showSuccessToast('Tournament created successfully');
            onDrawerClose();
          },
          onError: (error) => handleApiError(error),
        }
      );
      return;
    }

    const initialValues = getInitialValues();
    const changed = getChangedFields(values, initialValues);
    if (Object.keys(changed).length === 0 && !uploadedImage) {
      showInfoToast('No changes detected');
      return;
    }
    await saveTournamentAsync(
      {
        id: current.id,
        input: {
          name: changed.name,
          leagueId: changed.league,
          isComplete: changed.isComplete,
          yearCommenced:
            changed.yearCommenced === undefined ? undefined : toYear(changed.yearCommenced),
        },
        image: {
          imageSource: values.imageSource,
          previousImageSource: initialValues.imageSource,
          uploaded: uploadedImage,
        },
        currentName: initialValues.name,
        currentImage: current.image,
      },
      {
        onSuccess: () => {
          showSuccessToast('Tournament updated successfully');
          onDrawerClose();
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: ({ value }) => submit(value),
  });

  useEffect(() => {
    if (opened) {
      form.reset(getInitialValues());
    }
  }, [opened, drawerType, current]);

  return (
    <Drawer opened={opened} onClose={onDrawerClose} title={drawerTitle} position="right">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <Flex direction="column" gap="md">
          <form.Field
            name="name"
            validators={{ onChange: ({ value }) => (!value.trim() ? 'Name is required' : '') }}
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Name"
                required
                placeholder="Isabuhay 2026"
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="league"
            validators={{ onChange: ({ value }) => (!value ? 'League is required' : '') }}
            children={(field) => (
              <LeagueSelect
                disabled={isSubmitting}
                name={field.name}
                required
                error={field.state.meta.errors?.[0]}
                value={field.state.value}
                onChange={(value) => field.handleChange(value ?? '')}
                onBlur={field.handleBlur}
              />
            )}
          />

          {isCreate && (
            <>
              <form.Field
                name="type"
                children={(field) => (
                  <Select
                    label="Format"
                    description="Cannot be changed after the tournament is created"
                    required
                    allowDeselect={false}
                    disabled={isSubmitting}
                    data={TYPE_OPTIONS}
                    value={field.state.value}
                    onChange={(value) => value && field.handleChange(value as BattleType)}
                  />
                )}
              />
              <form.Field
                name="size"
                children={(field) => (
                  <Select
                    label="Bracket size"
                    description="Cannot be changed after the tournament is created"
                    required
                    allowDeselect={false}
                    disabled={isSubmitting}
                    data={SIZE_OPTIONS}
                    value={field.state.value}
                    onChange={(value) => value && field.handleChange(value)}
                  />
                )}
              />
            </>
          )}

          <form.Field
            name="yearCommenced"
            children={(field) => (
              <YearPickerInput
                label="Year commenced"
                description="Tournaments run all year, so only the year is recorded"
                placeholder="Pick a year"
                clearable
                disabled={isSubmitting}
                minDate="1990-01-01"
                maxDate="2100-12-31"
                value={field.state.value ? `${field.state.value}-01-01` : null}
                onChange={(value) => field.handleChange(value ? String(value).slice(0, 4) : '')}
              />
            )}
          />

          <form.Field
            name="imageSource"
            validators={{ onChange: ({ value }) => validateUrl(value) }}
            children={(field) => (
              <ImageSource
                isSubmitting={isSubmitting}
                field={field}
                folder="tournament"
                getName={() => form.getFieldValue('name')}
                onUpload={setUploadedImage}
              />
            )}
          />

          <form.Field
            name="isComplete"
            children={(field) => (
              <Switch
                disabled={isSubmitting}
                label="Complete"
                description="Turns on by itself when the final has a winner, and stays on while it does"
                name={field.name}
                checked={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.currentTarget.checked)}
              />
            )}
          />

          <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
