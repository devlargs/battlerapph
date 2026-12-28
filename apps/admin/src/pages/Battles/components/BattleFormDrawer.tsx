import { useEffect, useRef, useState } from 'react';
import { YOUTUBE_WATCH_URL_PREFIX } from '@battlerapph/utils';
import { useForm } from '@tanstack/react-form';
import { extractYouTubeVideoID, getYoutubeThumbnail } from 'largs-utils';
import { Button, Drawer, Flex, Image, MultiSelect, Switch, TextInput } from '@mantine/core';
import { useBattlePresence } from '@/api/battleLive';
import { useSaveBattle, type BattleInput } from '@/api/battles';
import { useEmceesByIdsQuery } from '@/api/emcees';
import { BattleTypeSelect } from '@/components/@lib/select/BattleTypeSelect/BattleTypeSelect';
import { CreatableMultiSelect } from '@/components/@lib/select/CreatableMultiSelect/CreatableMultiSelect';
import { EmceeSelect } from '@/components/@lib/select/EmceeSelect/EmceeSelect';
import { EventSelect } from '@/components/@lib/select/EventSelect/EventSelect';
import { BattleLiveNotice } from '@/components/BattleLive/BattleLive';
import { useEmcee } from '@/pages/Emcees/store/useEmcee';
import type { BattleType } from '@/types/database';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useBattle } from '../store/useBattle';
import { BattlePartFields } from './BattlePartFields';

/**
 * Mantine renders a Switch's whole row as one <label>, so a click anywhere in
 * it (text, description, empty space) toggles the switch. Only the track
 * itself should be the click target.
 */
const trackOnlySwitchStyles = {
  body: { pointerEvents: 'none', width: 'fit-content' },
  track: { pointerEvents: 'auto' },
} as const;

interface BattleFormValues {
  name: string;
  type: BattleType;
  event: string;
  emcees: string[];
  winners: string[];
  youtubeVideoUrls: string[];
  noVideoYet: boolean;
  promo: boolean;
  isComplete: boolean;
  partOf: string;
  partNumber: number | null;
  isMainEvent: boolean;
}

/** Form field names -> BattleInput keys (the form calls the event id `event`). */
const toBattleInput = (values: Partial<BattleFormValues>): Partial<BattleInput> => {
  const input: Partial<BattleInput> = {};
  if (values.name !== undefined) input.name = values.name;
  if (values.type !== undefined) input.type = values.type;
  if (values.event !== undefined) input.eventId = values.event || null;
  if (values.youtubeVideoUrls !== undefined) input.youtubeVideoUrls = values.youtubeVideoUrls;
  if (values.noVideoYet !== undefined) input.noVideoYet = values.noVideoYet;
  if (values.promo !== undefined) input.promo = values.promo;
  if (values.isComplete !== undefined) input.isComplete = values.isComplete;
  if (values.isMainEvent !== undefined) input.isMainEvent = values.isMainEvent;
  if (values.partOf !== undefined || values.partNumber !== undefined) {
    input.partOf = values.partOf || null;
    input.partNumber = values.partNumber ?? null;
  }
  return input;
};

export function BattleFormDrawer() {
  const { mutateAsync: saveBattleAsync, isPending: isSaving } = useSaveBattle();

  const opened = useBattle((e) => e.openDrawer);
  const drawerType = useBattle((e) => e.drawerType);
  const reset = useBattle((e) => e.resetBattleStore);
  const updateBattleFormValues = useBattle((e) => e.updateBattleFormValues);

  const createDefaults = useBattle((e) => e.createDefaults);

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

  const liveBattleId =
    opened && drawerType === 'update' && updateBattleFormValues.id
      ? updateBattleFormValues.id
      : null;
  useBattlePresence(liveBattleId);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Battle`;
  const isSubmitting = isSaving;

  const getInitialValues = (): BattleFormValues => {
    if (drawerType === 'create') {
      return {
        name: createDefaults.name ?? '',
        type: 'ONE_VS_ONE',
        event: '',
        emcees: [],
        winners: [],
        youtubeVideoUrls: createDefaults.youtubeVideoUrls ?? [],
        noVideoYet: false,
        promo: false,
        isComplete: false,
        partOf: '',
        partNumber: null,
        isMainEvent: false,
      };
    }
    return {
      name: updateBattleFormValues?.name ?? '',
      type: updateBattleFormValues?.type ?? 'ONE_VS_ONE',
      event: updateBattleFormValues?.event ?? '',
      emcees: updateBattleFormValues?.emcees ?? [],
      winners: updateBattleFormValues?.winners ?? [],
      youtubeVideoUrls: updateBattleFormValues?.youtubeVideoUrls ?? [],
      noVideoYet: !updateBattleFormValues?.youtubeVideoUrls?.length,
      promo: updateBattleFormValues?.promo ?? false,
      isComplete: updateBattleFormValues?.isComplete ?? false,
      partOf: updateBattleFormValues?.partOf ?? '',
      partNumber: updateBattleFormValues?.partNumber ?? null,
      isMainEvent: updateBattleFormValues?.isMainEvent ?? false,
    };
  };

  const createBattle = async (values: BattleFormValues) => {
    try {
      await saveBattleAsync({
        input: toBattleInput(values),
        emceeIds: values.emcees,
        winnerIds: values.promo || values.partOf ? [] : values.winners,
      });
      setPage(1);
      showSuccessToast('Battle created successfully');
      onDrawerClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  const updateBattle = async (values: BattleFormValues) => {
    const initialValues = getInitialValues();
    const changedFields = getChangedFields(values, initialValues);
    if ('partOf' in changedFields || 'partNumber' in changedFields) {
      changedFields.partOf = values.partOf;
      changedFields.partNumber = values.partNumber;
    }
    // Moving a battle drops the setting unless it is sent.
    if ('event' in changedFields && values.isMainEvent) {
      changedFields.isMainEvent = true;
    }

    if (Object.keys(changedFields).length === 0) {
      showInfoToast('No changes detected');
      return;
    }

    try {
      await saveBattleAsync({
        id: updateBattleFormValues.id,
        input: toBattleInput(changedFields),
        emceeIds: values.emcees,
        winnerIds: values.promo || values.partOf ? [] : values.winners,
        current: {
          name: updateBattleFormValues.name,
          youtubeVideoUrls: updateBattleFormValues.youtubeVideoUrls,
          image: updateBattleFormValues.image,
        },
      });
      showSuccessToast('Battle updated successfully');
      onDrawerClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: ({ value }) => {
      // Links typed before the switch went on stay in the form, but are not saved.
      const values = value.noVideoYet ? { ...value, youtubeVideoUrls: [] } : value;
      if (drawerType === 'create') {
        createBattle(values);
      } else {
        updateBattle(values);
      }
    },
  });

  formRef.current = form;

  useEffect(() => {
    if (opened) {
      form.reset(getInitialValues());
    }
  }, [opened, drawerType, updateBattleFormValues, createDefaults]);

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
          {opened && liveBattleId && (
            <BattleLiveNotice key={liveBattleId} battleId={liveBattleId} />
          )}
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
          <form.Field
            name="type"
            children={(field) => (
              <BattleTypeSelect
                disabled={isSubmitting}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(value) => value && field.handleChange(value as BattleType)}
                description={
                  drawerType === 'update'
                    ? 'Changing the type removes the judging. Match the emcees and winners to the new type'
                    : undefined
                }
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
                newestFirst
                disabled={isSubmitting}
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(value) => {
                  field.handleChange(value ?? '');
                  // It was the main event of the event it came from, not of the new one.
                  const initial = getInitialValues();
                  form.setFieldValue('isMainEvent', value === initial.event && initial.isMainEvent);
                }}
                onBlur={field.handleBlur}
                required
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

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

          <form.Subscribe
            selector={(state) =>
              [state.values.event, state.values.partOf, state.values.partNumber] as const
            }
            children={([eventId, partOf, partNumber]) => (
              <BattlePartFields
                eventId={eventId}
                battleId={drawerType === 'update' ? updateBattleFormValues.id : undefined}
                partOf={partOf}
                partNumber={partNumber}
                disabled={isSubmitting}
                onChange={(next) => {
                  form.setFieldValue('partOf', next.partOf);
                  form.setFieldValue('partNumber', next.partNumber);
                  if (next.partOf) {
                    form.setFieldValue('winners', []);
                    form.setFieldValue('isMainEvent', false);
                  }
                }}
              />
            )}
          />

          {!isPromo && (
            <form.Subscribe
              selector={(state) => state.values.partOf}
              children={(partOf) =>
                !partOf && (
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
                )
              }
            />
          )}

          <form.Field
            name="noVideoYet"
            children={(field) => (
              <Switch
                disabled={isSubmitting}
                label="No YouTube video yet"
                styles={trackOnlySwitchStyles}
                description="Save the battle now and add the video once it is released"
                id={field.name}
                name={field.name}
                checked={field.state.value ?? false}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.currentTarget.checked)}
              />
            )}
          />

          <form.Field
            name="youtubeVideoUrls"
            validators={{
              onChangeListenTo: ['noVideoYet'],
              onChange: ({ value, fieldApi }) => {
                if (fieldApi.form.getFieldValue('noVideoYet')) return '';
                if (!Array.isArray(value) || value.length === 0) {
                  return 'At least one Youtube Video URL is required';
                }
                return '';
              },
            }}
            children={(field) => (
              <form.Subscribe
                selector={(state) => state.values.noVideoYet}
                children={(noVideoYet) =>
                  !noVideoYet && (
                    <>
                      <CreatableMultiSelect
                        disabled={isSubmitting}
                        label="Youtube Video URLs"
                        name={field.name}
                        value={field.state.value ?? []}
                        onBlur={field.handleBlur}
                        onChange={(value) => {
                          const newValue = value
                            .map((url) => YOUTUBE_WATCH_URL_PREFIX + extractYouTubeVideoID(url))
                            .filter((url) => !url.includes('null'));
                          field.handleChange(newValue);
                        }}
                        required
                        error={field.state.meta.errors?.[0]}
                        disableDropdown
                      />
                      {field.state.value.map((url) => {
                        const videoId = extractYouTubeVideoID(url);
                        const thumbnailUrl = getYoutubeThumbnail(videoId!);
                        return <Image src={thumbnailUrl} key={url} alt={url} />;
                      })}
                    </>
                  )
                }
              />
            )}
          />

          <form.Subscribe
            selector={(state) => state.values.partOf}
            children={(partOf) =>
              !partOf && (
                <form.Field
                  name="promo"
                  children={(field) => (
                    <Switch
                      disabled={isSubmitting}
                      label="Promo"
                      styles={trackOnlySwitchStyles}
                      description={
                        drawerType === 'update'
                          ? 'Turning promo on removes the winners and judging, and applies to its parts too'
                          : ''
                      }
                      id={field.name}
                      name={field.name}
                      checked={field.state.value ?? false}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.currentTarget.checked)}
                    />
                  )}
                />
              )
            }
          />

          <form.Subscribe
            selector={(state) => state.values.partOf}
            children={(partOf) =>
              !partOf && (
                <form.Field
                  name="isMainEvent"
                  children={(field) => (
                    <Switch
                      disabled={isSubmitting}
                      label="Set this battle as main event"
                      styles={trackOnlySwitchStyles}
                      description="Replaces the event's current main event, if it has one"
                      id={field.name}
                      name={field.name}
                      checked={field.state.value ?? false}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.currentTarget.checked)}
                    />
                  )}
                />
              )
            }
          />

          {drawerType === 'update' && (
            <form.Field
              name="isComplete"
              children={(field) => (
                <Switch
                  disabled={isSubmitting}
                  label="Complete"
                  styles={trackOnlySwitchStyles}
                  description="Mark this battle as complete"
                  id={field.name}
                  name={field.name}
                  checked={field.state.value ?? false}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.currentTarget.checked)}
                />
              )}
            />
          )}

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
