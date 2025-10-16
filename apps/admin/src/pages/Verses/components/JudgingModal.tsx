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
import {
  useGetEmceesByIdQuery,
  useGetJudgesByIdQuery,
  useGetVersesQuery,
  useUpdateBattleJudgesMutation,
} from '@/graphql/generated/types';
import { Judge, useJudging } from '@/store/useJudging';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { EmceeSingleSelect } from '../../../components/@lib/select/EmceeSingleSelect/EmceeSingleSelect';
import { JudgeSingleSelect } from '../../../components/@lib/select/JudgeSingleSelect/JudgeSingleSelect';

export function JudgingModal() {
  const theme = useMantineTheme();
  const opened = useJudging((e) => e.openModal);
  const judgingFormValues = useJudging((e) => e.judgingFormValues);
  const setJudgingFormValues = useJudging((e) => e.setJudgingFormValues);
  const reset = useJudging((e) => e.resetJudgingStore);

  const { mutateAsync: updateBattleJudges, isPending: isUpdating } =
    useUpdateBattleJudgesMutation();

  // Get query key for cache invalidation - invalidate all verses queries
  const versesQueryKey = useGetVersesQuery.getKey();

  const [currentJudge, setCurrentJudge] = useState<{
    id: string;
    isEmceeJudge: boolean;
    emceeId?: string;
    judgeId?: string;
    name?: string;
    content: string;
    votedFor?: string[];
  }>({
    id: '',
    isEmceeJudge: true,
    emceeId: '',
    judgeId: '',
    name: '',
    content: '',
    votedFor: [],
  });

  const [emceeSelectKey, setEmceeSelectKey] = useState(0);
  const [judgeSelectKey, setJudgeSelectKey] = useState(0);
  const [isJudgeInputDirty, setIsJudgeInputDirty] = useState(false);

  const [collapsedJudges, setCollapsedJudges] = useState<Set<string>>(new Set());

  // Set all judges to collapsed by default when judges change
  useEffect(() => {
    const allJudgeIds = judgingFormValues.judges.map(
      (judge, index) => judge.judgeId || judge.alias || index.toString()
    );
    setCollapsedJudges(new Set(allJudgeIds));
  }, [judgingFormValues.judges]);

  // Get battle emcees from store
  const battleEmceeIds = judgingFormValues.battleEmceeIds;

  // Determine battle type and max votes allowed
  const getMaxVotes = (): number => {
    const emceeCount = battleEmceeIds.length;

    if (emceeCount === 2) return 1; // 1v1
    if (emceeCount === 4) return 2; // 2v2
    if (emceeCount === 6) return 3; // 3v3
    if (emceeCount === 10) return 5; // 5v5
    if (emceeCount > 10) return 1; // Royal Rumble (more than 10 emcees)

    return 1; // Default to 1 vote
  };

  const maxVotes = getMaxVotes();

  // Split judge IDs by prefix (emc for emcees, jdg for judges)
  const allJudgeIds = judgingFormValues.judges
    .filter((judge) => judge.judgeId !== null)
    .map((judge) => judge.judgeId!);

  // Include current judge's ID if it's an emcee judge
  if (
    currentJudge.isEmceeJudge &&
    currentJudge.emceeId &&
    !allJudgeIds.includes(currentJudge.emceeId)
  ) {
    allJudgeIds.push(currentJudge.emceeId);
  }

  // Split IDs by prefix
  const emceeIds = allJudgeIds.filter((id) => id.startsWith('emc'));
  const judgeIds = allJudgeIds.filter((id) => id.startsWith('jdg'));

  // Get emcee data for emcee judges
  const { data: emceesData } = useGetEmceesByIdQuery(
    { ids: emceeIds },
    { enabled: emceeIds.length > 0 }
  );

  // Get judge data for non-emcee judges
  const { data: judgesData } = useGetJudgesByIdQuery(
    { ids: judgeIds },
    { enabled: judgeIds.length > 0 }
  );

  // Get battle emcees data for "Voted For" buttons
  const { data: battleEmceesData } = useGetEmceesByIdQuery(
    { ids: battleEmceeIds },
    { enabled: battleEmceeIds.length > 0 }
  );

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

    // Check if judge is selected or name is provided for non-emcee judge
    if (!currentJudge.isEmceeJudge && !currentJudge.judgeId && !currentJudge.name?.trim()) {
      notifications.show({
        title: 'Please select a judge or enter judge name',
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

    // Check if voted for is selected
    if (!currentJudge.votedFor || currentJudge.votedFor.length === 0) {
      notifications.show({
        title: 'Please select who the judge voted for',
        message: '',
        color: 'red',
        position: 'top-right',
      });
      return false;
    }

    // Check if correct number of votes is selected
    if (currentJudge.votedFor.length !== maxVotes) {
      notifications.show({
        title: `Please select exactly ${maxVotes} ${maxVotes === 1 ? 'emcee' : 'emcees'}`,
        message: `This is a ${battleEmceeIds.length === 2 ? '1v1' : battleEmceeIds.length === 4 ? '2v2' : battleEmceeIds.length === 6 ? '3v3' : battleEmceeIds.length === 10 ? '5v5' : 'Royal Rumble'} battle`,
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
        (judge) => judge.judgeId === currentJudge.emceeId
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
    } else if (!currentJudge.isEmceeJudge && currentJudge.judgeId) {
      // Check if this judge is already added
      const isAlreadyJudge = judgingFormValues.judges.some(
        (judge) => judge.judgeId === currentJudge.judgeId
      );

      if (isAlreadyJudge) {
        notifications.show({
          title: 'This judge is already added',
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

    // Check if judge is selected or name is provided for non-emcee judge
    if (!currentJudge.isEmceeJudge && !currentJudge.judgeId && !currentJudge.name?.trim()) {
      return false;
    }

    // Check if content is provided
    const content = editor?.getHTML() || '';
    if (!content.trim() || content === '<p></p>') {
      return false;
    }

    // Check if voted for is selected
    if (!currentJudge.votedFor || currentJudge.votedFor.length === 0) {
      return false;
    }

    // Check if correct number of votes is selected
    if (currentJudge.votedFor.length !== maxVotes) {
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
      judgeId: currentJudge.isEmceeJudge
        ? currentJudge.emceeId || null
        : currentJudge.judgeId || null,
      alias: currentJudge.isEmceeJudge
        ? emceesData?.getEmceesById?.find((e) => e._id === currentJudge.emceeId)?.alias || ''
        : currentJudge.judgeId
          ? judgesData?.getJudgesById?.find((j) => j._id === currentJudge.judgeId)?.name || ''
          : currentJudge.name || '',
      content,
      votedFor: currentJudge.votedFor || [],
    };

    const updatedJudges = [...judgingFormValues.judges, newJudge];

    setJudgingFormValues({
      ...judgingFormValues,
      judges: updatedJudges,
    });

    // Reset current judge form
    resetCurrentJudgeForm();
  };

  const resetCurrentJudgeForm = () => {
    setCurrentJudge({
      id: '',
      isEmceeJudge: true,
      emceeId: '',
      judgeId: '',
      name: '',
      content: '',
      votedFor: [],
    });
    setEmceeSelectKey((prev) => prev + 1);
    setJudgeSelectKey((prev) => prev + 1);
    setIsJudgeInputDirty(false);
    editor?.commands.clearContent();
  };

  const handleUpdate = async () => {
    // Only validate if there's a current judge being added
    const hasCurrentJudge = currentJudge.isEmceeJudge
      ? currentJudge.emceeId
      : currentJudge.judgeId || currentJudge.name?.trim();
    const hasContent = editor?.getHTML()?.trim() && editor?.getHTML() !== '<p></p>';

    let judgesToSend = [...judgingFormValues.judges];

    if (hasCurrentJudge && hasContent) {
      if (!validateJudgeSelection()) {
        return;
      }

      const content = editor?.getHTML() || '';

      const finalJudge: Judge = {
        judgeId: currentJudge.isEmceeJudge
          ? currentJudge.emceeId || null
          : currentJudge.judgeId || null,
        alias: currentJudge.isEmceeJudge
          ? emceesData?.getEmceesById?.find((e) => e._id === currentJudge.emceeId)?.alias || ''
          : currentJudge.judgeId
            ? judgesData?.getJudgesById?.find((j) => j._id === currentJudge.judgeId)?.name || ''
            : currentJudge.name || '',
        content,
        votedFor: currentJudge.votedFor || [],
      };

      judgesToSend = [...judgingFormValues.judges, finalJudge];

      setJudgingFormValues({
        ...judgingFormValues,
        judges: judgesToSend,
      });
    }

    const input = {
      battleId: judgingFormValues.battleId,
      judging: judgesToSend,
    };

    await updateBattleJudges(
      { input },
      {
        onSuccess: async () => {
          showSuccessToast('Judges updated successfully!');
          resetCurrentJudgeForm();
          reset();
          // Invalidate all verses queries to refetch updated data
          await queryClient.invalidateQueries({
            queryKey: versesQueryKey,
            exact: false,
          });
          // Also invalidate any battle-specific queries
          await queryClient.invalidateQueries({
            queryKey: ['getVerses'],
            exact: false,
          });
        },
        onError: (error: unknown) => {
          handleGraphQLError(error);
        },
      }
    );
  };

  const removeJudge = (judgeId: string) => {
    const updatedJudges = judgingFormValues.judges.filter(
      (judge) => judge.judgeId !== judgeId && judge.alias !== judgeId
    );
    setJudgingFormValues({
      ...judgingFormValues,
      judges: updatedJudges,
    });
  };

  const getJudgeName = (judge: Judge): string => {
    if (judge.judgeId !== null) {
      // Check if it's an emcee judge (emc prefix)
      if (judge.judgeId.startsWith('emc')) {
        const emcee = emceesData?.getEmceesById?.find((e) => e._id === judge.judgeId);
        return emcee?.alias || 'Unknown Emcee';
      }
      // Check if it's a non-emcee judge (jdg prefix)
      if (judge.judgeId.startsWith('jdg')) {
        const judgeData = judgesData?.getJudgesById?.find((j) => j._id === judge.judgeId);
        return judgeData?.name || 'Unknown Judge';
      }
    }
    return judge.alias || 'Unknown Judge';
  };

  const getVotedForName = (judge: Judge): string => {
    if (judge.votedFor && judge.votedFor.length > 0) {
      const votedEmcees = judge.votedFor
        .map((emceeId) => battleEmceesData?.getEmceesById?.find((e) => e._id === emceeId)?.alias)
        .filter(Boolean);
      return votedEmcees.length > 0 ? votedEmcees.join(', ') : 'Unknown';
    }
    return 'Not selected';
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
      title="Judges"
    >
      <Flex direction="column" gap="sm">
        {/* Current Judge Form */}
        <div>
          <Switch
            label={currentJudge.isEmceeJudge ? 'Emcee Judge' : 'Non-Emcee Judge'}
            checked={currentJudge.isEmceeJudge}
            onChange={(event) => {
              setCurrentJudge({
                ...currentJudge,
                isEmceeJudge: event.currentTarget.checked,
                emceeId: '',
                judgeId: '',
                name: '',
              });
              setIsJudgeInputDirty(false);
            }}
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
              <Box>
                <JudgeSingleSelect
                  key={judgeSelectKey}
                  name="judgeSelect"
                  value={currentJudge.judgeId || ''}
                  onChange={(value) => {
                    setCurrentJudge({
                      ...currentJudge,
                      judgeId: value || '',
                      name: '',
                    });
                    setIsJudgeInputDirty(false);
                  }}
                  onBlur={() => {}}
                  label="Select Judge"
                  placeholder="Search and select judge"
                  error={undefined}
                  required={false}
                  disabled={isJudgeInputDirty}
                />
                <TextInput
                  label="Or Enter Judge Name"
                  placeholder="Enter judge name"
                  value={currentJudge.name || ''}
                  disabled={!!currentJudge.judgeId}
                  onChange={(event) => {
                    setCurrentJudge({
                      ...currentJudge,
                      name: event.currentTarget.value,
                      judgeId: '',
                    });
                    setIsJudgeInputDirty(!!event.currentTarget.value.trim());
                  }}
                  mt="sm"
                />
              </Box>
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

          <Box mt="xs">
            <Text size="sm" fw={500} mb="xs">
              Voted For ({currentJudge.votedFor?.length || 0}/{maxVotes})
            </Text>
            <Text size="xs" c="dimmed" mb="sm">
              Select {maxVotes} {maxVotes === 1 ? 'emcee' : 'emcees'} for this{' '}
              {battleEmceeIds.length === 2
                ? '1v1'
                : battleEmceeIds.length === 4
                  ? '2v2'
                  : battleEmceeIds.length === 6
                    ? '3v3'
                    : battleEmceeIds.length === 10
                      ? '5v5'
                      : 'Royal Rumble'}{' '}
              battle
            </Text>
            <Flex gap="sm" wrap="wrap">
              {battleEmceesData?.getEmceesById?.map((emcee) => {
                const isSelected = currentJudge.votedFor?.includes(emcee._id) || false;
                const canSelect = !isSelected && (currentJudge.votedFor?.length || 0) < maxVotes;

                return (
                  <Button
                    key={emcee._id}
                    size="sm"
                    variant={isSelected ? 'filled' : 'outline'}
                    color={isSelected ? 'blue' : canSelect ? 'gray' : 'red'}
                    disabled={!isSelected && !canSelect}
                    onClick={() => {
                      if (isSelected) {
                        // Remove from selection
                        setCurrentJudge({
                          ...currentJudge,
                          votedFor: currentJudge.votedFor?.filter((id) => id !== emcee._id) || [],
                        });
                      } else if (canSelect) {
                        // Add to selection
                        setCurrentJudge({
                          ...currentJudge,
                          votedFor: [...(currentJudge.votedFor || []), emcee._id],
                        });
                      }
                    }}
                  >
                    {emcee.alias}
                  </Button>
                );
              })}
            </Flex>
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
              {judgingFormValues.judges.map((judge, index) => (
                <Box
                  key={judge.judgeId || judge.alias || index}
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
                    onClick={() =>
                      toggleJudgeCollapse(judge.judgeId || judge.alias || index.toString())
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleJudgeCollapse(judge.judgeId || judge.alias || index.toString());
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
                      <Text size="xs" c="dimmed" mt={2}>
                        Voted for: {getVotedForName(judge)}
                      </Text>
                    </Box>
                    <Flex align="center" gap="sm">
                      <Text size="sm" c="dimmed">
                        {collapsedJudges.has(judge.judgeId || judge.alias || index.toString())
                          ? '▼'
                          : '▲'}
                      </Text>
                      <Button
                        size="xs"
                        color="red"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeJudge(judge.judgeId || judge.alias || index.toString());
                        }}
                      >
                        Remove
                      </Button>
                    </Flex>
                  </Box>
                  <Collapse
                    in={!collapsedJudges.has(judge.judgeId || judge.alias || index.toString())}
                  >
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
          <Button
            variant="outline"
            color="red"
            onClick={() => {
              resetCurrentJudgeForm();
              reset();
            }}
          >
            Cancel
          </Button>

          <Button onClick={handleUpdate} color="green" loading={isUpdating} disabled={isUpdating}>
            Update
          </Button>
        </Flex>
      </Flex>
    </Modal>
  );
}
