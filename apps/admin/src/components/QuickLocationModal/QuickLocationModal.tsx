import { useForm } from '@tanstack/react-form';
import { Button, Group, Modal, Stack, Text, TextInput } from '@mantine/core';
import { useSaveLocation, type Location } from '@/api/locations';
import { ProvinceSelect } from '@/components/@lib/select/ProvinceSelect/ProvinceSelect';
import { handleApiError } from '@/utils/handleApiError';
import { mapAddressOrEmpty, validateMapsLink } from '@/utils/validateMapUrl';

const NOT_AVAILABLE = 'N/A';

interface QuickLocationModalProps {
  opened: boolean;
  /** Typed text from the Location field; fills the name. */
  initialName: string;
  onClose: () => void;
  onCreated: (location: Location) => void;
}

/**
 * Adds a venue without leaving the event being edited. Asks only what the
 * Locations page requires; picture, map embed and contact details are filled
 * there later. Opens over the event drawer or the Add multiple events window.
 */
export function QuickLocationModal({
  opened,
  initialName,
  onClose,
  onCreated,
}: QuickLocationModalProps) {
  return (
    <Modal opened={opened} onClose={onClose} title="New location" centered>
      {opened && (
        <QuickLocationForm initialName={initialName} onClose={onClose} onCreated={onCreated} />
      )}
    </Modal>
  );
}

function QuickLocationForm({
  initialName,
  onClose,
  onCreated,
}: Omit<QuickLocationModalProps, 'opened'>) {
  const { mutateAsync: saveLocation, isPending } = useSaveLocation();

  const form = useForm({
    defaultValues: { name: initialName, address: '', province: '', googleMapsUrl: '' },
    onSubmit: async ({ value }) => {
      try {
        const location = await saveLocation({
          input: {
            name: value.name,
            address: value.address,
            province: value.province,
            googleMapsUrl: mapAddressOrEmpty(value.googleMapsUrl),
            googleEmbedUrl: '',
            phone: NOT_AVAILABLE,
            email: NOT_AVAILABLE,
            isComplete: false,
          },
          image: { imageSource: '', uploaded: null },
        });
        onCreated(location);
      } catch (error) {
        handleApiError(error);
      }
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          Saved as not complete. Add the picture, map and contact details on the Locations page
          later.
        </Text>

        <form.Field
          name="name"
          children={(field) => (
            <TextInput
              data-autofocus
              disabled={isPending}
              label="Name"
              required
              id="quick-location-name"
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          )}
        />

        <form.Field
          name="address"
          children={(field) => (
            <TextInput
              disabled={isPending}
              label="Address"
              required
              id="quick-location-address"
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          )}
        />

        <form.Field
          name="province"
          validators={{
            onSubmit: ({ value }) => (value ? undefined : 'Select a province from the list'),
          }}
          children={(field) => (
            <ProvinceSelect
              disabled={isPending}
              name="quick-location-province"
              value={field.state.value}
              onChange={(value) => field.handleChange(value ?? '')}
              onBlur={field.handleBlur}
              required
              error={field.state.meta.errors?.[0]}
            />
          )}
        />

        <form.Field
          name="googleMapsUrl"
          validators={{ onChange: ({ value }) => validateMapsLink(value) }}
          children={(field) => (
            <TextInput
              disabled={isPending}
              label="Google Maps link (optional)"
              id="quick-location-maps"
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value.trim())}
              error={field.state.meta.errors?.[0]}
            />
          )}
        />

        <Group justify="flex-end" gap="sm" wrap="nowrap">
          <Button variant="default" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" loading={isPending}>
            Add location
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
