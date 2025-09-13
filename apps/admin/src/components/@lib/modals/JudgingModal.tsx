import { useEffect, useState } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Box,
  Button,
  Collapse,
  Divider,
  Flex,
  Modal,
  Switch,
  Text,
  TextInput,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { RichTextEditor } from '@mantine/tiptap';
import { useGetEmceesByIdQuery } from '@/graphql/generated/types';
import { Judge, useJudging } from '@/store/useJudging';
import { EmceeSingleSelect } from '../select/EmceeSingleSelect/EmceeSingleSelect';

export function JudgingModal() {
  const theme = useMantineTheme();
  const opened = useJudging((e) => e.openModal);
  const judgingFormValues = useJudging((e) => e.judgingFormValues);
  const setJudgingFormValues = useJudging((e) => e.setJudgingFormValues);
  const reset = useJudging((e) => e.resetJudgingStore);

  const [currentJudge, setCurrentJudge] = useState<Judge>({
    id: '',
    isEmceeJudge: true,
    emceeId: '',
    name: '',
    content: '',
  });

  const [emceeSelectKey, setEmceeSelectKey] = useState(0);

  const [collapsedJudges, setCollapsedJudges] = useState<Set<string>>(new Set());

  // Get emcee data for display
  const emceeIds = judgingFormValues.judges
    .filter((judge) => judge.isEmceeJudge && judge.emceeId)
    .map((judge) => judge.emceeId!);

  const { data: emceesData } = useGetEmceesByIdQuery(
    { ids: emceeIds },
    { enabled: emceeIds.length > 0 }
  );

  // Get battle emcees from store
  const battleEmceeIds = judgingFormValues.battleEmceeIds;

  const editor = useEditor({
    extensions: [StarterKit],
    content: currentJudge.content,
  });

  useEffect(() => {
    editor?.commands.setContent(currentJudge.content || '');
  }, [editor, currentJudge.content]);

  const validateJudgeSelection = (): boolean => {
    // Check if emcee is selected
    if (currentJudge.isEmceeJudge && !currentJudge.emceeId) {
      notifications.show({
        title: 'Please select an emcee judge',
        message: '',
        color: 'red',
        position: 'top-right',
      });
      return false;
    }

    // Check if name is provided for non-emcee judge
    if (!currentJudge.isEmceeJudge && !currentJudge.name?.trim()) {
      notifications.show({
        title: 'Please enter judge name',
        message: '',
        color: 'red',
        position: 'top-right',
      });
      return false;
    }

    // Check if content is provided
    const content = editor?.getHTML() || '';
    if (!content.trim() || content === '<p></p>') {
      notifications.show({
        title: 'Please enter judge content',
        message: '',
        color: 'red',
        position: 'top-right',
      });
      return false;
    }

    if (currentJudge.isEmceeJudge && currentJudge.emceeId) {
      // Check if the selected emcee is also a battler
      if (battleEmceeIds.includes(currentJudge.emceeId)) {
        notifications.show({
          title: 'Judge cannot be the same as battler',
          message: '',
          color: 'red',
          position: 'top-right',
        });
        return false;
      }

      // Check if this emcee is already added as a judge
      const isAlreadyJudge = judgingFormValues.judges.some(
        (judge) => judge.isEmceeJudge && judge.emceeId === currentJudge.emceeId
      );

      if (isAlreadyJudge) {
        notifications.show({
          title: 'This emcee is already added as a judge',
          message: '',
          color: 'red',
          position: 'top-right',
        });
        return false;
      }
    }

    return true;
  };

  const isFormValid = (): boolean => {
    // Check if emcee is selected
    if (currentJudge.isEmceeJudge && !currentJudge.emceeId) {
      return false;
    }

    // Check if name is provided for non-emcee judge
    if (!currentJudge.isEmceeJudge && !currentJudge.name?.trim()) {
      return false;
    }

    // Check if content is provided
    const content = editor?.getHTML() || '';
    if (!content.trim() || content === '<p></p>') {
      return false;
    }

    return true;
  };

  const handleAddAnotherJudge = () => {
    if (!validateJudgeSelection()) {
      return;
    }

    const content = editor?.getHTML() || '';

    const newJudge: Judge = {
      id: `judge-${Date.now()}`,
      isEmceeJudge: currentJudge.isEmceeJudge,
      emceeId: currentJudge.isEmceeJudge ? currentJudge.emceeId : undefined,
      name: currentJudge.isEmceeJudge ? undefined : currentJudge.name,
      content,
    };

    const updatedJudges = [...judgingFormValues.judges, newJudge];

    setJudgingFormValues({
      ...judgingFormValues,
      judges: updatedJudges,
    });

    // Reset current judge form
    setCurrentJudge({
      id: '',
      isEmceeJudge: true,
      emceeId: '',
      name: '',
      content: '',
    });

    // Force re-render of emcee select to clear selection
    setEmceeSelectKey((prev) => prev + 1);
    editor?.commands.clearContent();
  };

  const handleUpdate = () => {
    // Only validate if there's a current judge being added
    const hasCurrentJudge = currentJudge.isEmceeJudge
      ? currentJudge.emceeId
      : currentJudge.name?.trim();
    const hasContent = editor?.getHTML()?.trim() && editor?.getHTML() !== '<p></p>';

    if (hasCurrentJudge && hasContent) {
      if (!validateJudgeSelection()) {
        return;
      }

      const content = editor?.getHTML() || '';

      const finalJudge: Judge = {
        id: `judge-${Date.now()}`,
        isEmceeJudge: currentJudge.isEmceeJudge,
        emceeId: currentJudge.isEmceeJudge ? currentJudge.emceeId : undefined,
        name: currentJudge.isEmceeJudge ? undefined : currentJudge.name,
        content,
      };

      const updatedJudges = [...judgingFormValues.judges, finalJudge];

      setJudgingFormValues({
        ...judgingFormValues,
        judges: updatedJudges,
      });
    }

    // TODO: Trigger the actual request here
    // console.log('Updating judges:', judgingFormValues.judges);

    reset();
  };

  const handleCancel = () => {
    reset();
  };

  const removeJudge = (judgeId: string) => {
    const updatedJudges = judgingFormValues.judges.filter((judge) => judge.id !== judgeId);
    setJudgingFormValues({
      ...judgingFormValues,
      judges: updatedJudges,
    });
  };

  const getJudgeName = (judge: Judge): string => {
    if (judge.isEmceeJudge && judge.emceeId) {
      const emcee = emceesData?.getEmceesById?.find((e) => e._id === judge.emceeId);
      return emcee?.alias || 'Unknown Emcee';
    }
    return judge.name || 'Unknown Judge';
  };

  const toggleJudgeCollapse = (judgeId: string) => {
    const newCollapsed = new Set(collapsedJudges);
    if (newCollapsed.has(judgeId)) {
      newCollapsed.delete(judgeId);
    } else {
      newCollapsed.add(judgeId);
    }
    setCollapsedJudges(newCollapsed);
  };

  return (
    <Modal
      withCloseButton={false}
      opened={opened}
      onClose={reset}
      size="xl"
      radius={0}
      transitionProps={{ transition: 'fade', duration: 200 }}
      title="Add Judges"
    >
      <Flex direction="column" gap="sm">
        {/* Current Judge Form */}
        <div>
          <Switch
            label={currentJudge.isEmceeJudge ? 'Add Emcee Judge' : 'Add Non-Emcee Judge'}
            checked={currentJudge.isEmceeJudge}
            onChange={(event) =>
              setCurrentJudge({
                ...currentJudge,
                isEmceeJudge: event.currentTarget.checked,
                emceeId: '',
                name: '',
              })
            }
          />

          <Box my="sm">
            {currentJudge.isEmceeJudge ? (
              <EmceeSingleSelect
                key={emceeSelectKey}
                name="emceeJudge"
                value={currentJudge.emceeId || ''}
                onChange={(value) =>
                  setCurrentJudge({
                    ...currentJudge,
                    emceeId: value || '',
                  })
                }
                onBlur={() => {}}
                label="Select Emcee Judge"
                placeholder="Search and select emcee"
                error={undefined}
                required={false}
              />
            ) : (
              <TextInput
                label="Judge Name"
                placeholder="Enter judge name"
                value={currentJudge.name || ''}
                onChange={(event) =>
                  setCurrentJudge({
                    ...currentJudge,
                    name: event.currentTarget.value,
                  })
                }
              />
            )}
          </Box>

          <Box>
            <Text size="sm" fw={500} mb="xs">
              Content
            </Text>
            <RichTextEditor editor={editor}>
              <RichTextEditor.Content />
            </RichTextEditor>
          </Box>
        </div>

        <Button variant="outline" onClick={handleAddAnotherJudge} disabled={!isFormValid()}>
          Add Judge
        </Button>

        {/* Existing Judges List */}
        {judgingFormValues.judges.length > 0 && (
          <>
            <Box>
              <Title order={4} mb="sm" c="white">
                Judges ({judgingFormValues.judges.length})
              </Title>
              {judgingFormValues.judges.map((judge) => (
                <Box
                  key={judge.id}
                  style={{
                    border: `1px solid ${theme.colors.dark[4]}`,
                    borderRadius: theme.radius.sm,
                    marginBottom: theme.spacing.sm,
                    overflow: 'hidden',
                    backgroundColor: theme.colors.dark[7],
                  }}
                >
                  <Box
                    role="button"
                    tabIndex={0}
                    style={{
                      padding: `${theme.spacing.sm} ${theme.spacing.sm}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      backgroundColor: theme.colors.dark[6],
                      transition: 'background-color 0.2s ease',
                    }}
                    onClick={() => toggleJudgeCollapse(judge.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleJudgeCollapse(judge.id);
                      }
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = theme.colors.dark[5];
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = theme.colors.dark[6];
                    }}
                  >
                    <Box>
                      <Text fw={600} size="sm" c="white">
                        {getJudgeName(judge)}
                      </Text>
                    </Box>
                    <Flex align="center" gap="sm">
                      <Text size="sm" c="dimmed">
                        {collapsedJudges.has(judge.id) ? '▼' : '▲'}
                      </Text>
                      <Button
                        size="xs"
                        color="red"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeJudge(judge.id);
                        }}
                      >
                        Remove
                      </Button>
                    </Flex>
                  </Box>
                  <Collapse in={!collapsedJudges.has(judge.id)}>
                    <Box
                      p="sm"
                      style={{
                        backgroundColor: theme.colors.dark[7],
                        borderTop: `1px solid ${theme.colors.dark[4]}`,
                        color: theme.colors.gray[0],
                      }}
                      dangerouslySetInnerHTML={{ __html: judge.content }}
                    />
                  </Collapse>
                </Box>
              ))}
            </Box>
            <Divider />
          </>
        )}

        <Flex gap="sm" justify="flex-end">
          <Button variant="outline" color="red" onClick={handleCancel}>
            Cancel
          </Button>

          <Button onClick={handleUpdate} color="green">
            Update
          </Button>
        </Flex>
      </Flex>
    </Modal>
  );
}
