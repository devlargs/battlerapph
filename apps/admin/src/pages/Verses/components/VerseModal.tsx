import { useEffect } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button, Flex, Modal } from '@mantine/core';
import { RichTextEditor } from '@mantine/tiptap';
import { useUpdateBattleFlags } from '@/api/battles';
import { useVerse } from '@/pages/Verses/store/useVerse';
import { handleApiError } from '@/utils/handleApiError';
import { revalidateWebsite } from '@/utils/revalidateWebsite';

export function VerseModal() {
  const opened = useVerse((e) => e.openModal);
  const updateVerseFormValues = useVerse((e) => e.updateVerseFormValues);
  const reset = useVerse((e) => e.resetVerseStore);
  const { mutateAsync, isPending } = useUpdateBattleFlags();

  const editor = useEditor({
    extensions: [StarterKit],
    content: updateVerseFormValues.verse,
  });

  const handleSave = async () => {
    try {
      if (editor?.getHTML()) {
        await mutateAsync({
          id: updateVerseFormValues.id,
          input: { verse: editor.getHTML() },
        });

        if (updateVerseFormValues.slug) {
          await revalidateWebsite([`/battles/${updateVerseFormValues.slug}`]);
        }
        reset();
      }
    } catch (ex) {
      handleApiError(ex);
    }
  };

  useEffect(() => {
    editor?.commands.setContent(updateVerseFormValues.verse || '');
  }, [editor, updateVerseFormValues]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(!isPending);
    }
  }, [editor, isPending]);

  return (
    <Modal
      withCloseButton={false}
      opened={opened}
      onClose={reset}
      size="xl"
      radius={0}
      transitionProps={{ transition: 'fade', duration: 200 }}
    >
      <RichTextEditor editor={editor}>
        <RichTextEditor.Toolbar sticky>
          <Flex style={{ width: '100%' }}>
            <RichTextEditor.ControlsGroup style={{ alignItems: 'center', width: '100%' }}>
              <RichTextEditor.H2 />
            </RichTextEditor.ControlsGroup>
            <Button size="xs" onClick={handleSave} disabled={isPending}>
              Save&nbsp;
            </Button>
          </Flex>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />
      </RichTextEditor>
    </Modal>
  );
}
