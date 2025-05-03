import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button, Drawer, Flex, MultiSelect, Switch, Textarea, TextInput } from '@mantine/core';
import { FileWithPath } from '@mantine/dropzone';
import { BattleTypeSelect } from '@/components/@lib/select/BattleTypeSelect/BattleTypeSelect';
import { EventSelect } from '@/components/@lib/select/EventSelect/EventSelect';
import { ImageUpload } from '@/components/ImageUpload/ImageUpload';
import {
  BattleType,
  CreateBattleInput,
  GetAllEmceesQuery,
  UpdateBattleInput,
  useCreateBattleMutation,
  useGetAllEmceesQuery,
  useGetBattlesQuery,
  useUpdateBattleMutation,
} from '@/graphql/generated/types';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useBattle } from '@/store/useBattle';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { EmceeSelect } from '../select/EmceeSelect/EmceeSelect';
import { LeagueSelect } from '../select/LeagueSelect/LeagueSelect';

export function BattleFormDrawer() {
  const { mutateAsync: createBattleAsync, isPending: createBattleLoading } =
    useCreateBattleMutation();
  const { mutateAsync: updateBattleAsync, isPending: updateBattleLoading } =
    useUpdateBattleMutation();
  const { mutateAsync: uploadFileAsync, isPending: isUploading } = useFileUpload();

  const queryKey = useGetBattlesQuery.getKey();
  const emceesQueryKey = useGetAllEmceesQuery.getKey();
  const opened = useBattle((e) => e.openDrawer);
  const drawerType = useBattle((e) => e.drawerType);
  const reset = useBattle((e) => e.resetBattleStore);
  const updateBattleFormValues = useBattle((e) => e.updateBattleFormValues);

  const [files, setFiles] = useState<FileWithPath[]>([]);
  const [existingImage, setExistingImage] = useState<string | undefined>(undefined);
  const [emceeIds, setEmceeIds] = useState<string[]>([]);

  const cachedData = queryClient.getQueryData<GetAllEmceesQuery>(emceesQueryKey);
  const emceesData = cachedData?.emcees?.edges?.map((edge) => edge.node).flat() ?? [];

  const selectedEmcees = emceesData.filter((emcee: { _id: string; alias: string }) =>
    emceeIds.includes(emcee._id)
  );

  useEffect(() => {
    if (updateBattleFormValues?.emcees) {
      setEmceeIds(updateBattleFormValues.emcees);
    }
  }, [updateBattleFormValues]);

  useEffect(() => {
    if (updateBattleFormValues?.image) {
      setExistingImage(updateBattleFormValues.image);
    }
  }, [updateBattleFormValues]);

  const drawerTitle = `${drawerType === 'create' ? 'Create' : 'Update'} Battle`;

  const getInitialValues = () => {
    if (drawerType === 'create') {
      return {
        name: '',
        type: BattleType.OneVsOne,
        event: '',
        league: '',
        emcees: [],
        winners: [],
        youtubeVideoUrls: [],
        promo: false,
      };
    }
    return {
      name: updateBattleFormValues?.name ?? '',
      type: updateBattleFormValues?.type ?? BattleType.OneVsOne,
      event: updateBattleFormValues?.event ?? '',
      league: updateBattleFormValues?.league ?? '',
      emcees: updateBattleFormValues?.emcees ?? [],
      winners: updateBattleFormValues?.winners ?? [],
      youtubeVideoUrls: updateBattleFormValues?.youtubeVideoUrls ?? [],
      promo: updateBattleFormValues?.promo ?? false,
    };
  };

  const createBattle = async (input: CreateBattleInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'battle', filename: input.name },
        });
        input.image = uploadResult.image;
        input.imageBlurHash = uploadResult.imageBlurHash;
      }

      const data = await createBattleAsync({ input });

      if (data.createBattle._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('Battle created successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  const updateBattle = async (input: UpdateBattleInput) => {
    try {
      if (files.length > 0) {
        const uploadResult = await uploadFileAsync({
          file: files[0],
          options: { folder: 'battle', filename: input.name! },
        });
        input.image = uploadResult.image;
        input.imageBlurHash = uploadResult.imageBlurHash;
      } else if (!existingImage) {
        input.image = null;
        input.imageBlurHash = null;
      }

      const data = await updateBattleAsync({
        input,
        id: updateBattleFormValues._id,
      });

      if (data.updateBattle._id === updateBattleFormValues._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('Battle updated successfully');
        onDrawerClose();
      }
    } catch (ex) {
      handleGraphQLError(ex);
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

  useEffect(() => {
    if (opened) {
      form.reset(getInitialValues());
    }
  }, [opened, drawerType, updateBattleFormValues]);

  const onDrawerClose = () => {
    reset();
    form.reset(getInitialValues());
    setFiles([]);
    setExistingImage(undefined);
    setEmceeIds([]);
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
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(value) => field.handleChange(value ?? '')}
                onBlur={field.handleBlur}
                required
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
                name={field.name}
                value={field.state.value ?? ''}
                onChange={(value) => field.handleChange(value ?? '')}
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

          <form.Field
            name="winners"
            children={(field) => {
              return (
                <MultiSelect
                  label="Winners"
                  placeholder="Select winner(s)"
                  id={field.name}
                  name={field.name}
                  value={field.state.value ?? []}
                  onBlur={field.handleBlur}
                  onChange={(value) => field.handleChange(value)}
                  data={selectedEmcees.map((emcee: { _id: string; alias: string }) => ({
                    value: emcee._id,
                    label: emcee.alias,
                  }))}
                  disabled={!emceeIds.length}
                />
              );
            }}
          />

          <form.Field
            name="youtubeVideoUrls"
            children={(field) => (
              <Textarea
                required
                label="YouTube Video URLs"
                description="Enter one URL per line"
                id={field.name}
                name={field.name}
                value={field.state.value?.join('\n') ?? ''}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value.split('\n').filter(Boolean))}
              />
            )}
          />

          <form.Field
            name="promo"
            children={(field) => (
              <Switch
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

          <ImageUpload
            onFilesChange={setFiles}
            onExistingImageChange={setExistingImage}
            existingImage={existingImage}
            label="Drop Battle Image Here"
          />

          <Button
            type="submit"
            data-disabled={createBattleLoading || updateBattleLoading || isUploading}
            loading={createBattleLoading || updateBattleLoading || isUploading}
            disabled={createBattleLoading || updateBattleLoading || isUploading}
          >
            {drawerTitle}
          </Button>
        </Flex>
      </form>
    </Drawer>
  );
}
