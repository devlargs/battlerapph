import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { generateSlug } from 'largs-utils';
import { Button, Drawer, Flex, Input, Switch, Text, TextInput } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { modals } from '@mantine/modals';
import { useSaveEvent } from '@/api/events';
import { LeagueSelect } from '@/components/@lib/select/LeagueSelect/LeagueSelect';
import { LocationSelect } from '@/components/@lib/select/LocationSelect/LocationSelect';
import ImageSource from '@/components/ImageSource';
import { DATE_FORMAT } from '@/constants/formats';
import type { UploadedImage } from '@/lib/images';
import styles from '@/styles/DatePicker.module.css';
import { getChangedFields } from '@/utils/getChangedFields';
import { handleApiError } from '@/utils/handleApiError';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { validateUrl } from '@/utils/validateUrl';
import { useEvent } from '../store/useEvent';

type EventFormValues = {
  name: string;
  date: string;
  league?: string;
  location: string;
  imageSource: string;
  isComplete: boolean;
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
      };
    }
    return {
      name: updateEventFormValues?.name ?? '',
      date: updateEventFormValues?.date ?? '',
      location: updateEventFormValues?.location ?? '',
      imageSource: updateEventFormValues?.imageSource ?? '',
      isComplete: updateEventFormValues?.isComplete ?? false,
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
        },
        image: { imageSource: input.imageSource, uploaded: uploadedImage },
      },
      {
        onSuccess: async () => {
          setPage(1);
          showSuccessToast('Event created successfully');
          onDrawerClose();
          await revalidateWebsite(['/', '/events']);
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

    const nameHasNotChanged = !('name' in changedFields);
    const revalidatePaths = ['/', '/events'];

    if (nameHasNotChanged && initialValues.name) {
      const slug = generateSlug(initialValues.name);
      revalidatePaths.push(`/events/${slug}`);
    }

    await saveEventAsync(
      {
        id: updateEventFormValues.id,
        input: {
          name: changedFields.name,
          date: changedFields.date === undefined ? undefined : changedFields.date || null,
          locationId:
            changedFields.location === undefined ? undefined : changedFields.location || null,
          isComplete: changedFields.isComplete,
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
          setPage(1);
          showSuccessToast('Event updated successfully');
          onDrawerClose();
          await revalidateWebsite(revalidatePaths);
        },
        onError: (error) => handleApiError(error),
      }
    );
  };

  const form = useForm({
    defaultValues: getInitialValues(),
    onSubmit: (values) => {
      const { name, date, league, location, imageSource, isComplete } = values.value;

      if (drawerType === 'create') {
        modals.openConfirmModal({
          title: 'Confirm',
          children: (
            <Text>
              Once you create this event, you will not be able to change its league. Are you sure
              you want to proceed?
            </Text>
          ),
          labels: {
            confirm: 'Yes, proceed.',
            cancel: 'Cancel',
          },
          onConfirm: () => {
            createEvent({
              name,
              date,
              location,
              imageSource,
              league,
              isComplete,
            });
          },
        });
      } else {
        updateEvent({
          name,
          date,
          location,
          imageSource,
          isComplete,
        });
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

          {drawerType === 'create' && (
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
                  error={field.state.meta.errors?.[0]}
                  value={field.state.value ?? ''}
                  onChange={(value) => field.handleChange(value ?? '')}
                  onBlur={field.handleBlur}
                />
              )}
            />
          )}

          <form.Field
            name="location"
            validators={{
              onChange: ({ value }) => (!value ? 'Location is required' : ''),
            }}
            children={(field) => (
              <LocationSelect
                disabled={isSubmitting}
                name={field.name}
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(value) => field.handleChange(value ?? '')}
                error={field.state.meta.errors?.[0]}
                required
              />
            )}
          />

          <form.Field
            name="date"
            validators={{
              onChange: ({ value }) =>
                !value || value.length === 0 ? 'At least one date is required' : '',
            }}
            children={(field) => (
              <Input.Wrapper label="Event Dates" required error={field.state.meta.errors?.[0]}>
                <div className="flex items-center gap-2">
                  <div className={styles.wrapper}>
                    <DatePicker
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
            name="imageSource"
            validators={{
              onChange: ({ value }) => validateUrl(value),
            }}
            children={(field) => (
              <ImageSource
                isSubmitting={isSubmitting}
                field={field}
                folder="event"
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
                description="Mark this event as complete"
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
