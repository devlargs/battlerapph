import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, Input, Switch, Textarea, TextInput } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { EVENT_NOTE_MAX_LENGTH, useSaveEvent } from '@/api/events';
import { LeagueSelect } from '@/components/@lib/select/LeagueSelect/LeagueSelect';
import { LocationSelect } from '@/components/@lib/select/LocationSelect/LocationSelect';
import ImageSource from '@/components/ImageSource';
import { DATE_FORMAT } from '@/constants/formats';
import type { UploadedImage } from '@/lib/images';
import styles from '@/styles/DatePicker.module.css';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { validateUrl } from '@/utils/validateUrl';
import { hasEstimatedDateNote, setEstimatedDateNote } from '../lib/estimatedDateNote';
import { validatePlaylistUrl } from '../lib/eventDrafts';
import { useEvent } from '../store/useEvent';

type EventFormValues = {
  name: string;
  date: string;
  league: string;
  location: string;
  imageSource: string;
  isComplete: boolean;
  note: string;
  youtubePlaylistUrl: string;
};

export function EventFormDrawer() {
  const { mutateAsync: saveEventAsync, isPending: isSaving } = useSaveEvent();

  const opened = useEvent((e) => e.openDrawer);
  const drawerType = useEvent((e) => e.drawerType);
  const reset = useEvent((e) => e.resetEventStore);
  const updateEventFormValues = useEvent((e) => e.updateEventFormValues);
  const setPage = useEvent((e) => e.setPage);

  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Event`;
  const isSubmitting = isSaving;

  const getInitialValues = (): EventFormValues => {
    if (drawerType === 'create') {
      return {
        name: '',
        date: '',
        league: '',
        location: '',
        imageSource: '',
        isComplete: false,
        note: '',
        youtubePlaylistUrl: '',
      };
    }
    return {
      name: updateEventFormValues?.name ?? '',
      date: updateEventFormValues?.date ?? '',
      league: updateEventFormValues?.league ?? '',
      location: updateEventFormValues?.location ?? '',
      imageSource: updateEventFormValues?.imageSource ?? '',
      isComplete: updateEventFormValues?.isComplete ?? false,
      note: updateEventFormValues?.note ?? '',
      youtubePlaylistUrl: updateEventFormValues?.youtubePlaylistUrl ?? '',
    };
  };

  const createEvent = async (input: EventFormValues) => {
    await saveEventAsync(
      {
        input: {
          name: input.name,
          date: input.date || null,
          leagueId: input.league || null,
          locationId: input.location || null,
          isComplete: input.isComplete,
          note: input.note,
          youtubePlaylistUrl: input.youtubePlaylistUrl,
        },
        image: { imageSource: input.imageSource, uploaded: uploadedImage },
      },
      {
        onSuccess: async () => {
          setPage(1);
          showSuccessToast('Event created successfully');
          onDrawerClose();
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const updateEvent = async (input: EventFormValues) => {
    const initialValues = getInitialValues();
    const changedFields = getChangedFields(input, initialValues);

    if (Object.keys(changedFields).length === 0 && !uploadedImage) {
      showInfoToast('No changes detected');
      return;
    }

    await saveEventAsync(
      {
        id: updateEventFormValues.id,
        input: {
          name: changedFields.name,
          date: changedFields.date === undefined ? undefined : changedFields.date || null,
          leagueId: changedFields.league === undefined ? undefined : changedFields.league || null,
          locationId:
            changedFields.location === undefined ? undefined : changedFields.location || null,
          isComplete: changedFields.isComplete,
          note: changedFields.note,
          youtubePlaylistUrl: changedFields.youtubePlaylistUrl,
        },
        image: {
          imageSource: input.imageSource,
          previousImageSource: initialValues.imageSource,
          uploaded: uploadedImage,
        },
        currentName: initialValues.name,
        currentImage: updateEventFormValues.image,
      },
      {
        onSuccess: async () => {
          showSuccessToast('Event updated successfully');
          onDrawerClose();
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: (values) => {
      if (drawerType === 'create') {
        createEvent(values.value);
      } else {
        updateEvent(values.value);
      }
    },
  });

  useEffect(() => {
    if (opened) {
      form.reset(getInitialValues());
    }
  }, [opened, drawerType, updateEventFormValues]);

  const onDrawerClose = () => {
    reset();
    setUploadedImage(null);
    form.reset(getInitialValues());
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
            validators={{
              onChange: ({ value }) => (!value ? 'Name is required' : ''),
            }}
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Name"
                required
                description=""
                id={field.name}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="league"
            validators={{
              onChange: ({ value }) => (!value ? 'League is required' : ''),
            }}
            children={(field) => (
              <LeagueSelect
                disabled={isSubmitting}
                name={field.name}
                required
                description={
                  drawerType === 'update'
                    ? "This event's battles move to the new league too."
                    : undefined
                }
                error={field.state.meta.errors?.[0]}
                value={field.state.value ?? ''}
                onChange={(value) => field.handleChange(value ?? '')}
                onBlur={field.handleBlur}
              />
            )}
          />

          <form.Field
            name="location"
            validators={{
              onChangeListenTo: ['isComplete'],
              onChange: ({ value, fieldApi }) =>
                !value && fieldApi.form.getFieldValue('isComplete')
                  ? 'Location is required for a complete event'
                  : '',
            }}
            children={(field) => (
              <LocationSelect
                disabled={isSubmitting}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value ?? '')}
                error={field.state.meta.errors?.[0]}
                required={false}
                placeholder="Optional until the event is complete"
              />
            )}
          />

          <form.Field
            name="date"
            validators={{
              onChangeListenTo: ['isComplete'],
              onChange: ({ value, fieldApi }) =>
                (!value || value.length === 0) && fieldApi.form.getFieldValue('isComplete')
                  ? 'At least one date is required'
                  : '',
            }}
            children={(field) => (
              <Input.Wrapper label="Event Dates" error={field.state.meta.errors?.[0]}>
                <div className="flex items-center gap-2">
                  <div className={styles.wrapper}>
                    <DatePicker
                      // The calendar reads defaultDate only on mount, so each event gets its own.
                      key={updateEventFormValues.id}
                      defaultDate={updateEventFormValues.date || undefined}
                      value={field.state.value ?? ''}
                      onChange={(value) => {
                        if (!isSubmitting) {
                          field.handleChange(value ?? '');
                        }
                      }}
                      onBlur={field.handleBlur}
                      styles={{
                        levelsGroup: {
                          width: '100%',
                        },
                        calendarHeader: {
                          width: '100%',
                        },
                        month: {
                          width: '100%',
                        },
                      }}
                    />
                  </div>
                  {field.state.value && (
                    // TODO - remove inline style
                    <div style={{ fontSize: '14px', marginTop: '10px' }}>
                      <span style={{ fontWeight: 'bold' }}>Selected Date:</span>{' '}
                      <span>
                        {field.state.value && dayjs(field.state.value).format(DATE_FORMAT)}
                      </span>
                    </div>
                  )}
                </div>
                {/*  <style>
                  {`
                    .datepicker-container div[data-month-level="true"] {
                      display: flex;
                      flex-direction: column;
                      width: 100%;
                      justify-content: center;
                      align-items: center;
                    }
                  `}
                </style> */}
              </Input.Wrapper>
            )}
          />

          <form.Field
            name="note"
            validators={{
              onChange: ({ value }) =>
                value.trim().length > EVENT_NOTE_MAX_LENGTH
                  ? `The note can have at most ${EVENT_NOTE_MAX_LENGTH} characters`
                  : '',
            }}
            children={(field) => (
              <>
                <Switch
                  disabled={isSubmitting}
                  label="Date is an estimate"
                  description="Adds a sentence to the note saying the date is not confirmed"
                  checked={hasEstimatedDateNote(field.state.value)}
                  onChange={(e) =>
                    field.handleChange(
                      setEstimatedDateNote(field.state.value, e.currentTarget.checked)
                    )
                  }
                />
                <Textarea
                  disabled={isSubmitting}
                  label="Note"
                  description="Optional. Shown on the event page, for example when the exact date is not known."
                  autosize
                  minRows={3}
                  maxRows={8}
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  error={field.state.meta.errors?.[0]}
                />
              </>
            )}
          />

          <form.Field
            name="imageSource"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <ImageSource
                isSubmitting={isSubmitting}
                field={field}
                folder="event"
                getName={() => form.getFieldValue('name')}
                onUpload={setUploadedImage}
              />
            )}
          />

          <form.Field
            name="youtubePlaylistUrl"
            validators={{
              onChange: ({ value }) => validatePlaylistUrl(value),
            }}
            children={(field) => (
              <TextInput
                disabled={isSubmitting}
                label="Video playlist"
                description="Optional. The YouTube playlist of this event's battles, read by Add multiple battles."
                placeholder="https://www.youtube.com/playlist?list=…"
                id={field.name}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                error={field.state.meta.errors?.[0]}
              />
            )}
          />

          <form.Field
            name="isComplete"
            children={(field) => (
              <Switch
                disabled={isSubmitting}
                label="Complete"
                description="Only complete events are shown on the website. Needs a location and a date."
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
