import { useEffect } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button, Flex, Modal } from '@mantine/core';
import { RichTextEditor } from '@mantine/tiptap';
import {
  SiteSettingsType,
  useGetAllSiteSettingsQuery,
  useUpdateSiteSettingsMutation,
} from '@/graphql/generated/types';
import { useSiteSettings } from '@/store/useSiteSettingsData';
import { formatSettingName } from '@/utils/formatSettingName';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function UpdateSiteSettingModal() {
  const opened = useSiteSettings((e) => e.openUpdateModal);
  const selectedSiteSetting = useSiteSettings((e) => e.selectedSiteSetting);
  const reset = useSiteSettings((e) => e.resetSiteSettingsStore);
  const { mutateAsync, isPending } = useUpdateSiteSettingsMutation();

  const queryKey = useGetAllSiteSettingsQuery.getKey();

  const editor = useEditor({
    extensions: [StarterKit],
    content: selectedSiteSetting?.content || '',
  });

  const handleSave = async () => {
    try {
      if (editor?.getHTML() && selectedSiteSetting?._id) {
        const data = await mutateAsync({
          id: selectedSiteSetting._id,
          input: {
            content: editor.getHTML(),
          },
        });

        if (data?.updateSiteSetting) {
          switch (selectedSiteSetting.type) {
            case SiteSettingsType.About:
              await revalidateWebsite(['/about']);
              break;
            case SiteSettingsType.PrivacyPolicy:
              await revalidateWebsite(['/privacy-policy']);
              break;
            case SiteSettingsType.TermsAndConditions:
              await revalidateWebsite(['/terms-and-conditions']);
              break;
            case SiteSettingsType.CopyrightDisclaimer:
              await revalidateWebsite(['/']);
              break;
            default:
              break;
          }

          await queryClient.invalidateQueries({ queryKey });
          showSuccessToast('Site setting updated successfully');
          reset();
        }
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  useEffect(() => {
    editor?.commands.setContent(selectedSiteSetting?.content || '');
  }, [editor, selectedSiteSetting]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(!isPending);
    }
  }, [editor, isPending]);

  if (!selectedSiteSetting) return null;

  return (
    <Modal
      withCloseButton={false}
      opened={opened}
      onClose={reset}
      size="xl"
      radius={0}
      transitionProps={{ transition: 'fade', duration: 200 }}
      title={`Update ${formatSettingName(selectedSiteSetting.type)} Setting`}
    >
      <RichTextEditor editor={editor}>
        <RichTextEditor.Toolbar sticky>
          <Flex style={{ width: '100%' }}>
            <RichTextEditor.ControlsGroup style={{ alignItems: 'center', width: '100%' }}>
              <RichTextEditor.H1 />
              <RichTextEditor.H2 />
              <RichTextEditor.H3 />
              <RichTextEditor.Bold />
              <RichTextEditor.Italic />
              <RichTextEditor.Underline />
              <RichTextEditor.Strikethrough />
              <RichTextEditor.ClearFormatting />
              <RichTextEditor.BulletList />
              <RichTextEditor.OrderedList />
              <RichTextEditor.Link />
              <RichTextEditor.Unlink />
            </RichTextEditor.ControlsGroup>
            <Button size="xs" onClick={handleSave} disabled={isPending}>
              {isPending ? 'Saving...' : 'Save'}
            </Button>
          </Flex>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />
      </RichTextEditor>
    </Modal>
  );
}
