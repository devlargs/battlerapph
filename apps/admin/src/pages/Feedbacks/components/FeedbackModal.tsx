import { useEffect, useRef } from 'react';
import { generateSlug, unslugify } from 'largs-utils';
import { Box, Button, Grid, Group, Loader, Modal, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  FeedbackStatus,
  UpdateEmceeInput,
  useGetBattleByIdQuery,
  useGetEmceeByIdQuery,
  useUpdateBattleVerseMutation,
  useUpdateEmceeMutation,
  useUpdateFeedbackStatusMutation,
} from '@/graphql/generated/types';
import { useFeedback } from '@/pages/Feedbacks/store/useFeedback';
import { getTextDifferences } from '@/utils/getTextDifferences';
import { queryClient } from '@/utils/queryClient';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { showErrorToast } from '@/utils/showErrorToast';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function FeedbackModal() {
  const opened = useFeedback((e) => e.openModal);
  const selectedFeedback = useFeedback((e) => e.selectedFeedback);
  const reset = useFeedback((e) => e.resetFeedbackStore);

  const shouldFetchBattle = Boolean(
    selectedFeedback?.page?.toLowerCase() === 'battle' && selectedFeedback?.pageId
  );

  const shouldFetchEmcee = Boolean(
    selectedFeedback?.page?.toLowerCase() === 'emcee' && selectedFeedback?.pageId
  );

  const { data: battleData, isLoading: isBattleLoading } = useGetBattleByIdQuery(
    { id: selectedFeedback?.pageId || '' },
    { enabled: shouldFetchBattle }
  );

  const { data: emceeData, isLoading: isEmceeLoading } = useGetEmceeByIdQuery(
    { id: selectedFeedback?.pageId || '' },
    { enabled: shouldFetchEmcee }
  );

  const { mutateAsync: updateBattleVerseMutation, isPending: isUpdatingVerse } =
    useUpdateBattleVerseMutation();
  const { mutateAsync: updateEmceeMutation, isPending: isUpdatingEmcee } =
    useUpdateEmceeMutation();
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
          if (selectedFeedback?.page?.toLowerCase() === 'battle') {
            await updateBattleVerseMutation({
              id: selectedFeedback.pageId,
              verse: selectedFeedback.content,
              updatedBy: selectedFeedback.createdBy._id,
            });

            await queryClient.invalidateQueries({ queryKey: ['getBattleById'] });
            if (battleData?.battle?.name) {
              await revalidateWebsite([`/battles/${generateSlug(battleData?.battle?.name)}`]);
            }
          }

          await updateFeedbackStatusMutation({
            id: selectedFeedback._id,
            status: FeedbackStatus.Approved,
          });

          await queryClient.invalidateQueries({ queryKey: ['getFeedbacks'] });

          showSuccessToast('Feedback approved and changes applied successfully');
          reset();
        } catch (error) {
          showErrorToast('Error approving feedback and applying changes');
        }
      },
    });
  };

  const feedbackFieldToKey = (field: string) =>
    field.toLowerCase().replace(/_([a-z])/g, (_: string, c: string) => c.toUpperCase());

  const feedbackFieldToLabel = (field: string) =>
    field
      .split('_')
      .map((w: string) => w.charAt(0) + w.slice(1).toLowerCase())
      .join(' ');

  const handleApproveAndApplyEmceeChanges = () => {
    if (
      !selectedFeedback?.pageId ||
      !selectedFeedback?.content ||
      !selectedFeedback?.field
    ) {
      showErrorToast('Missing required feedback data');
      return;
    }

    modals.openConfirmModal({
      title: 'Approve and Apply Changes',
      children: (
        <Text size="sm">
          Are you sure you want to approve this feedback and apply the changes to the emcee&apos;s{' '}
          {feedbackFieldToLabel(selectedFeedback.field)} field? This action will update the emcee
          profile and mark the feedback as approved.
        </Text>
      ),
      labels: { confirm: 'Approve and Apply', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        try {
          const fieldKey = feedbackFieldToKey(selectedFeedback.field);
          const emceeInput: UpdateEmceeInput = {
            [fieldKey]: selectedFeedback.content,
            updatedBy: selectedFeedback.createdBy?._id,
          };

          await updateEmceeMutation({
            id: selectedFeedback.pageId,
            input: emceeInput,
          });

          await queryClient.invalidateQueries({ queryKey: ['getEmceeById'] });

          if (selectedFeedback?.slug) {
            await revalidateWebsite([`/emcees/${selectedFeedback.slug}`]);
          }

          await updateFeedbackStatusMutation({
            id: selectedFeedback._id,
            status: FeedbackStatus.Approved,
          });

          await queryClient.invalidateQueries({ queryKey: ['getFeedbacks'] });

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

  const { originalText: highlightedPrevious, newText: highlightedSuggested } = getTextDifferences(
    previousVersion,
    suggestedVersion
  );

  const emceeFieldKey = selectedFeedback?.field ? feedbackFieldToKey(selectedFeedback.field) : '';
  const emceeFieldLabel = selectedFeedback?.field
    ? feedbackFieldToLabel(selectedFeedback.field)
    : 'Unknown Field';

  const emceeDetails = emceeData?.getEmceeById;
  const rawPreviousEmceeValue =
    emceeFieldKey && emceeDetails
      ? (emceeDetails as Record<string, unknown>)[emceeFieldKey]
      : null;
  const previousEmceeValue =
    rawPreviousEmceeValue != null
      ? typeof rawPreviousEmceeValue === 'string'
        ? rawPreviousEmceeValue
        : JSON.stringify(rawPreviousEmceeValue, null, 2)
      : '';
  const suggestedEmceeValue = selectedFeedback?.content || '';

  const { originalText: highlightedEmceePrevious, newText: highlightedEmceeSuggested } =
    getTextDifferences(previousEmceeValue, suggestedEmceeValue);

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
  }, [opened, highlightedPrevious, highlightedSuggested, highlightedEmceePrevious, highlightedEmceeSuggested]);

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
      ) : selectedFeedback?.page?.toLowerCase() === 'emcee' ? (
        <Box>
          <Title order={3} mb="md" c="white">
            Emcee {emceeFieldLabel} Update
          </Title>

          {isEmceeLoading ? (
            <Loader size="sm" />
          ) : !previousEmceeValue ? (
            <Box>
              <Text size="sm" fw={500} mb="xs">
                Field to Add:{' '}
                <Text span c="yellow" fw={700}>
                  {emceeFieldLabel}
                </Text>
              </Text>
              <Box
                p="md"
                style={{
                  border: '1px solid var(--mantine-color-dark-4)',
                  borderRadius: 'var(--mantine-radius-sm)',
                  backgroundColor: 'var(--mantine-color-dark-7)',
                  minHeight: '200px',
                  maxHeight: '600px',
                  overflow: 'auto',
                  color: 'var(--mantine-color-gray-0)',
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.7,
                }}
              >
                {suggestedEmceeValue || 'No content provided'}
              </Box>
            </Box>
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
                    __html: highlightedEmceePrevious || 'No previous version available',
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
                    __html: highlightedEmceeSuggested || 'No suggested version available',
                  }}
                />
              </Grid.Col>
            </Grid>
          )}

          <Group justify="flex-end" mt="md">
            <Button
              color="green"
              onClick={handleApproveAndApplyEmceeChanges}
              loading={isUpdatingEmcee || isUpdatingStatus}
              disabled={
                !selectedFeedback?.pageId ||
                !selectedFeedback?.content ||
                !selectedFeedback?.field
              }
            >
              Approve and Apply Changes
            </Button>
          </Group>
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
