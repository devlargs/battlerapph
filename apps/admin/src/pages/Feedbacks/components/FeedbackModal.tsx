import { useEffect, useRef } from 'react';
import { unslugify } from 'largs-utils';
import { Box, Button, Grid, Group, Loader, Modal, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  FeedbackStatus,
  useGetBattleByIdQuery,
  useUpdateBattleVerseMutation,
  useUpdateFeedbackStatusMutation,
} from '@/graphql/generated/types';
import { useFeedback } from '@/pages/Feedbacks/store/useFeedback';
import { queryClient } from '@/utils/queryClient';
import { showErrorToast } from '@/utils/showErrorToast';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function FeedbackModal() {
  const opened = useFeedback((e) => e.openModal);
  const selectedFeedback = useFeedback((e) => e.selectedFeedback);
  const reset = useFeedback((e) => e.resetFeedbackStore);

  const shouldFetchBattle = Boolean(
    selectedFeedback?.page?.toLowerCase() === 'battle' && selectedFeedback?.pageId
  );

  const { data: battleData, isLoading: isBattleLoading } = useGetBattleByIdQuery(
    { id: selectedFeedback?.pageId || '' },
    { enabled: shouldFetchBattle }
  );

  const { mutateAsync: updateBattleVerseMutation, isPending: isUpdatingVerse } =
    useUpdateBattleVerseMutation();
  const { mutateAsync: updateFeedbackStatusMutation, isPending: isUpdatingStatus } =
    useUpdateFeedbackStatusMutation();

  const handleApproveAndApplyChanges = () => {
    if (
      !selectedFeedback?.pageId ||
      !selectedFeedback?.content ||
      !selectedFeedback?.createdBy?._id
    ) {
      showErrorToast('Missing required feedback data');
      return;
    }

    modals.openConfirmModal({
      title: 'Approve and Apply Changes',
      children: (
        <Text size="sm">
          Are you sure you want to approve this feedback and apply the changes to the battle verse?
          This action will update the battle verse and mark the feedback as approved.
        </Text>
      ),
      labels: { confirm: 'Approve and Apply', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        try {
          await updateBattleVerseMutation({
            id: selectedFeedback.pageId,
            verse: selectedFeedback.content,
            updatedBy: selectedFeedback.createdBy._id,
          });

          await updateFeedbackStatusMutation({
            id: selectedFeedback._id,
            status: FeedbackStatus.Approved,
          });

          await queryClient.invalidateQueries({ queryKey: ['getFeedbacks'] });
          await queryClient.invalidateQueries({ queryKey: ['getBattleById'] });

          showSuccessToast('Feedback approved and changes applied successfully');
          reset();
        } catch (error) {
          showErrorToast('Error approving feedback and applying changes');
        }
      },
    });
  };

  const previousVersion = battleData?.battle?.verse || '';
  const suggestedVersion = selectedFeedback?.content || '';

  const getDifferences = (text1: string, text2: string) => {
    if (!text1 || !text2) return { text1, text2 };

    const words1 = text1.split(' ');
    const words2 = text2.split(' ');
    const maxLength = Math.max(words1.length, words2.length);

    const highlighted1 = [];
    const highlighted2 = [];

    for (let i = 0; i < maxLength; i++) {
      const word1 = words1[i] || '';
      const word2 = words2[i] || '';

      if (word1 !== word2) {
        highlighted1.push(
          `<mark style="background-color: #ff6b6b; color: white; padding: 2px 4px; border-radius: 3px;">${word1}</mark>`
        );
        highlighted2.push(
          `<mark style="background-color: #51cf66; color: white; padding: 2px 4px; border-radius: 3px;">${word2}</mark>`
        );
      } else {
        highlighted1.push(word1);
        highlighted2.push(word2);
      }
    }

    return {
      text1: highlighted1.join(' '),
      text2: highlighted2.join(' '),
    };
  };

  const { text1: highlightedPrevious, text2: highlightedSuggested } = getDifferences(
    previousVersion,
    suggestedVersion
  );

  const previousRef = useRef<HTMLDivElement>(null);
  const suggestedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!opened) return;

    const setupScrollSync = () => {
      const previousElement = previousRef.current;
      const suggestedElement = suggestedRef.current;

      if (!previousElement || !suggestedElement) {
        setTimeout(setupScrollSync, 100);
        return;
      }

      const handleScroll = (source: HTMLDivElement, target: HTMLDivElement) => {
        const scrollPercentage = source.scrollTop / (source.scrollHeight - source.clientHeight);
        const targetScrollTop = scrollPercentage * (target.scrollHeight - target.clientHeight);
        target.scrollTop = targetScrollTop;
      };

      const handlePreviousScroll = () => {
        if (previousElement.scrollTop !== suggestedElement.scrollTop) {
          handleScroll(previousElement, suggestedElement);
        }
      };

      const handleSuggestedScroll = () => {
        if (suggestedElement.scrollTop !== previousElement.scrollTop) {
          handleScroll(suggestedElement, previousElement);
        }
      };

      previousElement.addEventListener('scroll', handlePreviousScroll);
      suggestedElement.addEventListener('scroll', handleSuggestedScroll);

      return () => {
        previousElement.removeEventListener('scroll', handlePreviousScroll);
        suggestedElement.removeEventListener('scroll', handleSuggestedScroll);
      };
    };

    const cleanup = setupScrollSync();
    return cleanup;
  }, [opened, highlightedPrevious, highlightedSuggested]);

  return (
    <Modal
      withCloseButton={false}
      opened={opened}
      onClose={reset}
      size="90%"
      radius={0}
      transitionProps={{ transition: 'fade', duration: 200 }}
      title={selectedFeedback?.slug ? unslugify(selectedFeedback.slug) : 'Feedback Details'}
    >
      {selectedFeedback?.page?.toLowerCase() === 'battle' ? (
        <Box>
          <Title order={3} mb="md" c="white">
            Battle Verse Comparison
          </Title>

          {isBattleLoading ? (
            <Loader size="sm" />
          ) : (
            <Grid>
              <Grid.Col span={6}>
                <Text size="sm" fw={500} mb="xs" c="red">
                  Previous Version
                </Text>
                <Box
                  ref={previousRef}
                  p="md"
                  style={{
                    border: '1px solid var(--mantine-color-dark-4)',
                    borderRadius: 'var(--mantine-radius-sm)',
                    backgroundColor: 'var(--mantine-color-dark-7)',
                    minHeight: '400px',
                    maxHeight: '600px',
                    overflow: 'auto',
                    color: 'var(--mantine-color-gray-0)',
                  }}
                  dangerouslySetInnerHTML={{
                    __html: highlightedPrevious || 'No previous version available',
                  }}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <Text size="sm" fw={500} mb="xs" c="green">
                  Suggested Version
                </Text>
                <Box
                  ref={suggestedRef}
                  p="md"
                  style={{
                    border: '1px solid var(--mantine-color-dark-4)',
                    borderRadius: 'var(--mantine-radius-sm)',
                    backgroundColor: 'var(--mantine-color-dark-7)',
                    minHeight: '400px',
                    maxHeight: '600px',
                    overflow: 'auto',
                    color: 'var(--mantine-color-gray-0)',
                  }}
                  dangerouslySetInnerHTML={{
                    __html: highlightedSuggested || 'No suggested version available',
                  }}
                />
              </Grid.Col>
            </Grid>
          )}

          {selectedFeedback?.page?.toLowerCase() === 'battle' && (
            <Group justify="flex-end" mt="md">
              <Button
                color="green"
                onClick={handleApproveAndApplyChanges}
                loading={isUpdatingVerse || isUpdatingStatus}
                disabled={!selectedFeedback?.pageId || !selectedFeedback?.content}
              >
                Approve and Apply Changes
              </Button>
            </Group>
          )}
        </Box>
      ) : (
        <Box>
          <Text size="sm" c="dimmed">
            Feedback details for {selectedFeedback?.page} page will be implemented later.
          </Text>
        </Box>
      )}
    </Modal>
  );
}
