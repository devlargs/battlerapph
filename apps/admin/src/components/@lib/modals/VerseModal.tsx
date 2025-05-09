import { useEffect } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button, Flex, Modal } from '@mantine/core';
import { RichTextEditor } from '@mantine/tiptap';
import { useGetAllVersesQuery, useUpdateVerseMutation } from '@/graphql/generated/types';
import { useVerse } from '@/store/useVerse';
import { queryClient } from '@/utils/queryClient';

export function VerseModal() {
  const opened = useVerse((e) => e.openModal);
  const updateVerseFormValues = useVerse((e) => e.updateVerseFormValues);
  const reset = useVerse((e) => e.resetVerseStore);
  const { mutateAsync } = useUpdateVerseMutation();

  const queryKey = useGetAllVersesQuery.getKey();

  const editor = useEditor({
    extensions: [StarterKit],
    content: updateVerseFormValues.verse,
  });

  const handleSave = async () => {
    if (editor?.getHTML()) {
      const data = await mutateAsync({
        id: updateVerseFormValues._id,
        input: {
          verse: editor.getHTML(),
        },
      });

      if (data?.updateVerse) {
        reset();
        queryClient.invalidateQueries({ queryKey });
      }
    }
  };

  useEffect(() => {
    editor?.commands.setContent(updateVerseFormValues.verse || '');
  }, [editor, updateVerseFormValues]);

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
            <Button size="xs" onClick={handleSave}>
              Save&nbsp;
            </Button>
          </Flex>
        </RichTextEditor.Toolbar>

        <RichTextEditor.Content />
      </RichTextEditor>
    </Modal>
  );
}
