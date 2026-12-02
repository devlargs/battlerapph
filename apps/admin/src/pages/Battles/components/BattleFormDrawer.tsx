import { useEffect, useRef, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { extractYouTubeVideoID, generateSlug, getYoutubeThumbnail } from 'largs-utils';
import { Button, Drawer, Flex, Image, MultiSelect, Switch, TextInput } from '@mantine/core';
import { useSaveBattle, type BattleInput } from '@/api/battles';
import { useEmceesByIdsQuery } from '@/api/emcees';
import { BattleTypeSelect } from '@/components/@lib/select/BattleTypeSelect/BattleTypeSelect';
import { CreatableMultiSelect } from '@/components/@lib/select/CreatableMultiSelect/CreatableMultiSelect';
import { EmceeSelect } from '@/components/@lib/select/EmceeSelect/EmceeSelect';
import { EventSelect } from '@/components/@lib/select/EventSelect/EventSelect';
import { YOUTUBE_VIDEO_URL_FORMAT } from '@/constants/youtube';
import { useEmcee } from '@/pages/Emcees/store/useEmcee';
import type { BattleType } from '@/types/database';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useBattle } from '../store/useBattle';

interface BattleFormValues {
  name: string;
  type: BattleType;
  event: string;
  emcees: string[];
  winners: string[];
  youtubeVideoUrls: string[];
  promo: boolean;
  isComplete: boolean;
}

/** Form field names -> BattleInput keys (the form calls the event id `event`). */
const toBattleInput = (values: Partial<BattleFormValues>): Partial<BattleInput> => {
  const input: Partial<BattleInput> = {};
  if (values.name !== undefined) input.name = values.name;
  if (values.type !== undefined) input.type = values.type;
  if (values.event !== undefined) input.eventId = values.event || null;
  if (values.youtubeVideoUrls !== undefined) input.youtubeVideoUrls = values.youtubeVideoUrls;
  if (values.promo !== undefined) input.promo = values.promo;
  if (values.isComplete !== undefined) input.isComplete = values.isComplete;
  return input;
};

export function BattleFormDrawer() {
  const { mutateAsync: saveBattleAsync, isPending: isSaving } = useSaveBattle();

  const opened = useBattle((e) => e.openDrawer);
  const drawerType = useBattle((e) => e.drawerType);
  const reset = useBattle((e) => e.resetBattleStore);
  const updateBattleFormValues = useBattle((e) => e.updateBattleFormValues);

  const setPage = useBattle((e) => e.setPage);

  const [emceeIds, setEmceeIds] = useState<string[]>([]);
  const [isPromo, setIsPromo] = useState<boolean>(false);
  const formRef = useRef<any>(null);

  const selectedEmcees = useEmcee((e) => e.selectedEmcees);
  const setSelectedEmcees = useEmcee((e) => e.setSelectedEmcees);
  const resetEmceeStore = useEmcee((e) => e.resetEmceeStore);

  const { data: initialEmceesData } = useEmceesByIdsQuery(updateBattleFormValues?.emcees || [], {
    enabled: !!updateBattleFormValues?.emcees?.length,
  });

  useEffect(() => {
    if (updateBattleFormValues?.emcees) {
      setEmceeIds(updateBattleFormValues.emcees);
    }
  }, [updateBattleFormValues]);

  useEffect(() => {
    if (initialEmceesData) {
      const emceeOptions = initialEmceesData.map((emcee) => ({
        value: emcee.id,
        label: emcee.alias,
      }));
      setSelectedEmcees(emceeOptions);
    }
  }, [initialEmceesData, setSelectedEmcees]);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Battle`;
  const isSubmitting = isSaving;

  const getInitialValues = (): BattleFormValues => {
    if (drawerType === 'create') {
      return {
        name: '',
        type: 'ONE_VS_ONE',
        event: '',
        emcees: [],
        winners: [],
        youtubeVideoUrls: [],
        promo: false,
        isComplete: false,
      };
    }
    return {
      name: updateBattleFormValues?.name ?? '',
      type: updateBattleFormValues?.type ?? 'ONE_VS_ONE',
      event: updateBattleFormValues?.event ?? '',
      emcees: updateBattleFormValues?.emcees ?? [],
      winners: updateBattleFormValues?.winners ?? [],
      youtubeVideoUrls: updateBattleFormValues?.youtubeVideoUrls ?? [],
      promo: updateBattleFormValues?.promo ?? false,
      isComplete: updateBattleFormValues?.isComplete ?? false,
    };
  };

  const createBattle = async (values: BattleFormValues) => {
    try {
      await saveBattleAsync({
        input: toBattleInput(values),
        emceeIds: values.emcees,
        winnerIds: values.promo ? [] : values.winners,
      });
      setPage(1);
      showSuccessToast('Battle created successfully');
      onDrawerClose();
      await revalidateWebsite(['/', '/battles']);
    } catch (error) {
      handleApiError(error);
    }
  };

  const updateBattle = async (values: BattleFormValues) => {
    const initialValues = getInitialValues();
    const changedFields = getChangedFields(values, initialValues);

    if (Object.keys(changedFields).length === 0) {
      showInfoToast('No changes detected');
      return;
    }

    const nameHasNotChanged = !('name' in changedFields);
    const revalidatePaths = ['/', '/battles'];

    if (nameHasNotChanged && initialValues.name) {
      const slug = generateSlug(initialValues.name);
      revalidatePaths.push(`/battles/${slug}`);
    }

    try {
      await saveBattleAsync({
        id: updateBattleFormValues.id,
        input: toBattleInput(changedFields),
        emceeIds: values.emcees,
        winnerIds: values.promo ? [] : values.winners,
        current: {
          name: updateBattleFormValues.name,
          youtubeVideoUrls: updateBattleFormValues.youtubeVideoUrls,
          image: updateBattleFormValues.image,
        },
      });
      setPage(1);
      showSuccessToast('Battle updated successfully');
      onDrawerClose();
      await revalidateWebsite(revalidatePaths);
    } catch (error) {
      handleApiError(error);
    }
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: (values) => {
      if (drawerType === 'create') {
        createBattle(values.value);
      } else {
        updateBattle(values.value);
      }
    },
  });

  formRef.current = form;

  useEffect(() => {
    if (opened) {
      form.reset(getInitialValues());
    }
  }, [opened, drawerType, updateBattleFormValues]);

  useEffect(() => {
    if (formRef.current) {
      const currentWinners = formRef.current.getFieldValue('winners') || [];
      const validWinners = currentWinners.filter((winnerId: string) => emceeIds.includes(winnerId));

      if (validWinners.length !== currentWinners.length) {
        formRef.current.setFieldValue('winners', validWinners);
      }
    }
  }, [emceeIds]);

  useEffect(() => {
    const checkPromo = () => {
      if (formRef.current) {
        const promoValue = formRef.current.getFieldValue('promo') ?? false;
        setIsPromo(promoValue);
        if (promoValue) {
          formRef.current.setFieldValue('winners', []);
        }
      }
    };

    const interval = setInterval(checkPromo, 50);
    checkPromo();

    return () => clearInterval(interval);
  }, []);

  const onDrawerClose = () => {
    reset();
    form.reset(getInitialValues());
    setEmceeIds([]);
    resetEmceeStore();
  };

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
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Battle Name"
                required
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          />
          {drawerType === 'create' && (
            <>
              <form.Field
                name="type"
                children={(field) => (
                  <BattleTypeSelect
                    disabled={isSubmitting}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(value) => field.handleChange(value as BattleType)}
                    required
                    error={field.state.meta.errors?.[0]}
                  />
                )}
              />

              <form.Field
                name="event"
                validators={{
                  onChange: ({ value }) => (!value ? 'Event is required' : ''),
                }}
                children={(field) => (
                  <EventSelect
                    disabled={isSubmitting}
                    name={field.name}
                    value={field.state.value ?? ''}
                    onChange={(value) => field.handleChange(value ?? '')}
                    onBlur={field.handleBlur}
                    required
                    error={field.state.meta.errors?.[0]}
                  />
                )}
              />
            </>
          )}

          <form.Field
            name="emcees"
            children={(field) => (
              <EmceeSelect
                disabled={isSubmitting}
                name={field.name}
                value={field.state.value ?? []}
                onChange={(value) => {
                  field.handleChange(value);
                  setEmceeIds(value);
                }}
                onBlur={field.handleBlur}
                required
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          {!isPromo && (
            <form.Field
              name="winners"
              children={(field) => (
                <MultiSelect
                  label="Winners"
                  placeholder="Select winner(s)"
                  id={field.name}
                  name={field.name}
                  value={field.state.value ?? []}
                  onBlur={field.handleBlur}
                  onChange={(value) => field.handleChange(value)}
                  data={selectedEmcees.map((emcee) => ({
                    value: emcee.value,
                    label: emcee.label,
                  }))}
                  disabled={!emceeIds.length || isSubmitting}
                />
              )}
            />
          )}

          <form.Field
            name="youtubeVideoUrls"
            validators={{
              onChange: ({ value }) => {
                if (!Array.isArray(value) || value.length === 0) {
                  return 'At least one Youtube Video URL is required';
                }
                return '';
              },
            }}
            children={(field) => (
              <>
                <CreatableMultiSelect
                  disabled={isSubmitting}
                  label="Youtube Video URLs"
                  name={field.name}
                  value={field.state.value ?? []}
                  onBlur={field.handleBlur}
                  onChange={(value) => {
                    const newValue = value
                      .map((url) => YOUTUBE_VIDEO_URL_FORMAT + extractYouTubeVideoID(url))
                      .filter((url) => !url.includes('null'));
                    field.handleChange(newValue);
                  }}
                  required
                  error={field.state.meta.errors?.[0]}
                  disableDropdown
                />
                {field.state.value.length
                  ? field.state.value.map((url) => {
                      const videoId = extractYouTubeVideoID(url);
                      const thumbnailUrl = getYoutubeThumbnail(videoId!);
                      return <Image src={thumbnailUrl} key={url} alt={url} />;
                    })
                  : null}
              </>
            )}
          />

          {drawerType === 'create' && (
            <form.Field
              name="promo"
              children={(field) => (
                <Switch
                  disabled={isSubmitting}
                  label="Promo"
                  description=""
                  id={field.name}
                  name={field.name}
                  checked={field.state.value ?? false}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.currentTarget.checked)}
                />
              )}
            />
          )}

          <form.Field
            name="isComplete"
            children={(field) => (
              <Switch
                disabled={isSubmitting}
                label="Complete"
                description="Mark this battle as complete"
                id={field.name}
                name={field.name}
                checked={field.state.value ?? false}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.currentTarget.checked)}
              />
            )}
          />

          <Button
            type="submit"
            data-disabled={isSubmitting}
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
