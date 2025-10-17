import { useEffect } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button, Flex, Modal } from '@mantine/core';
import { RichTextEditor } from '@mantine/tiptap';
import { useGetVersesQuery, useUpdateBattleVerseMutation } from '@/graphql/generated/types';
import { useVerse } from '@/pages/Verses/store/useVerse';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { revalidateWebsite } from '@/utils/revalidateWebsite';

export function VerseModal() {
  const opened = useVerse((e) => e.openModal);
  const updateVerseFormValues = useVerse((e) => e.updateVerseFormValues);
  const reset = useVerse((e) => e.resetVerseStore);
  const { mutateAsync, isPending } = useUpdateBattleVerseMutation();

  const queryKey = useGetVersesQuery.getKey();

  const editor = useEditor({
    extensions: [StarterKit],
    content: updateVerseFormValues.verse,
  });

  const handleSave = async () => {
    try {
      if (editor?.getHTML()) {
        const data = await mutateAsync({
          id: updateVerseFormValues._id,
          verse: editor.getHTML(),
        });

        if (data?.updateBattleVerse) {
          await queryClient.invalidateQueries({ queryKey });
          if (updateVerseFormValues.slug) {
            await revalidateWebsite([`/battles/${updateVerseFormValues.slug}`]);
          }
          reset();
        }
      }
    } catch (ex) {
      handleGraphQLError(ex);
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
