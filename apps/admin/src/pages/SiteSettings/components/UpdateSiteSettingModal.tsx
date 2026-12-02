import { useEffect } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button, Flex, Modal } from '@mantine/core';
import { RichTextEditor } from '@mantine/tiptap';
import { useUpdateSiteSetting } from '@/api/siteSettings';
import { useSiteSettings } from '@/store/useSiteSettingsData';
import { formatSettingName } from '@/utils/formatSettingName';
import { handleApiError } from '@/utils/handleApiError';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function UpdateSiteSettingModal() {
  const opened = useSiteSettings((e) => e.openUpdateModal);
  const selectedSiteSetting = useSiteSettings((e) => e.selectedSiteSetting);
  const reset = useSiteSettings((e) => e.resetSiteSettingsStore);
  const { mutateAsync, isPending } = useUpdateSiteSetting();

  const editor = useEditor({
    extensions: [StarterKit],
    content: selectedSiteSetting?.content || '',
  });

  const handleSave = async () => {
    try {
      if (editor?.getHTML() && selectedSiteSetting?.id) {
        await mutateAsync({ id: selectedSiteSetting.id, content: editor.getHTML() });

        switch (selectedSiteSetting.type) {
          case 'ABOUT':
            await revalidateWebsite(['/about']);
            break;
          case 'PRIVACY_POLICY':
            await revalidateWebsite(['/privacy-policy']);
            break;
          case 'TERMS_AND_CONDITIONS':
            await revalidateWebsite(['/terms-and-conditions']);
            break;
          case 'COPYRIGHT_DISCLAIMER':
            await revalidateWebsite(['/']);
            break;
          default:
            break;
        }

        showSuccessToast('Site setting updated successfully');
        reset();
      }
    } catch (ex) {
      handleApiError(ex);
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
