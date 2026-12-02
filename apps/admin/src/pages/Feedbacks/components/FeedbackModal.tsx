import { useEffect, useRef } from 'react';
import { generateSlug, unslugify } from 'largs-utils';
import { Box, Button, Grid, Group, Loader, Modal, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  FeedbackStatus,
  UpdateEmceeInput,
  UpdateLeagueInput,
  UpdateLocationInput,
  useGetBattleByIdQuery,
  useGetEmceeByIdQuery,
  useGetLeagueByIdQuery,
  useGetLocationByIdQuery,
  useUpdateBattleVerseMutation,
  useUpdateEmceeMutation,
  useUpdateLeagueMutation,
  useUpdateLocationMutation,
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

  const shouldFetchLeague = Boolean(
    selectedFeedback?.page?.toLowerCase() === 'league' && selectedFeedback?.pageId
  );

  const shouldFetchLocation = Boolean(
    selectedFeedback?.page?.toLowerCase() === 'location' && selectedFeedback?.pageId
  );

  const { data: battleData, isLoading: isBattleLoading } = useGetBattleByIdQuery(
    { id: selectedFeedback?.pageId || '' },
    { enabled: shouldFetchBattle }
  );

  const { data: emceeData, isLoading: isEmceeLoading } = useGetEmceeByIdQuery(
    { id: selectedFeedback?.pageId || '' },
    { enabled: shouldFetchEmcee }
  );

  const { data: leagueData, isLoading: isLeagueLoading } = useGetLeagueByIdQuery(
    { id: selectedFeedback?.pageId || '' },
    { enabled: shouldFetchLeague }
  );

  const { data: locationData, isLoading: isLocationLoading } = useGetLocationByIdQuery(
    { id: selectedFeedback?.pageId || '' },
    { enabled: shouldFetchLocation }
  );

  const { mutateAsync: updateBattleVerseMutation, isPending: isUpdatingVerse } =
    useUpdateBattleVerseMutation();
  const { mutateAsync: updateEmceeMutation, isPending: isUpdatingEmcee } =
    useUpdateEmceeMutation();
  const { mutateAsync: updateLeagueMutation, isPending: isUpdatingLeague } =
    useUpdateLeagueMutation();
  const { mutateAsync: updateLocationMutation, isPending: isUpdatingLocation } =
    useUpdateLocationMutation();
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

  const handleApproveAndApplyLeagueChanges = () => {
    if (!selectedFeedback?.pageId || !selectedFeedback?.content || !selectedFeedback?.field) {
      showErrorToast('Missing required feedback data');
      return;
    }

    modals.openConfirmModal({
      title: 'Approve and Apply Changes',
      children: (
        <Text size="sm">
          Are you sure you want to approve this feedback and apply the changes to the league&apos;s{' '}
          {feedbackFieldToLabel(selectedFeedback.field)} field? This action will update the league
          and mark the feedback as approved.
        </Text>
      ),
      labels: { confirm: 'Approve and Apply', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        try {
          const fieldKey = feedbackFieldToKey(selectedFeedback.field);
          const leagueInput: UpdateLeagueInput = {
            [fieldKey]: selectedFeedback.content,
            updatedBy: selectedFeedback.createdBy?._id,
          };

          await updateLeagueMutation({ id: selectedFeedback.pageId, input: leagueInput });
          await queryClient.invalidateQueries({ queryKey: ['getLeagueById'] });

          if (selectedFeedback?.slug) {
            await revalidateWebsite([`/leagues/${selectedFeedback.slug}`]);
          }

          await updateFeedbackStatusMutation({
            id: selectedFeedback._id,
            status: FeedbackStatus.Approved,
          });

          await queryClient.invalidateQueries({ queryKey: ['getFeedbacks'] });
          showSuccessToast('Feedback approved and changes applied successfully');
          reset();
        } catch {
          showErrorToast('Error approving feedback and applying changes');
        }
      },
    });
  };

  const handleApproveAndApplyLocationChanges = () => {
    if (!selectedFeedback?.pageId || !selectedFeedback?.content || !selectedFeedback?.field) {
      showErrorToast('Missing required feedback data');
      return;
    }

    modals.openConfirmModal({
      title: 'Approve and Apply Changes',
      children: (
        <Text size="sm">
          Are you sure you want to approve this feedback and apply the changes to the location&apos;s{' '}
          {feedbackFieldToLabel(selectedFeedback.field)} field? This action will update the location
          and mark the feedback as approved.
        </Text>
      ),
      labels: { confirm: 'Approve and Apply', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        try {
          const fieldKey = feedbackFieldToKey(selectedFeedback.field);
          const locationInput: UpdateLocationInput = {
            [fieldKey]: selectedFeedback.content,
            updatedBy: selectedFeedback.createdBy?._id,
          };

          await updateLocationMutation({ id: selectedFeedback.pageId, input: locationInput });
          await queryClient.invalidateQueries({ queryKey: ['getLocationById'] });

          if (selectedFeedback?.slug) {
            await revalidateWebsite([`/locations/${selectedFeedback.slug}`]);
          }

          await updateFeedbackStatusMutation({
            id: selectedFeedback._id,
            status: FeedbackStatus.Approved,
          });

          await queryClient.invalidateQueries({ queryKey: ['getFeedbacks'] });
          showSuccessToast('Feedback approved and changes applied successfully');
          reset();
        } catch {
          showErrorToast('Error approving feedback and applying changes');
        }
      },
    });
  };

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

  // League diff
  const leagueDetails = leagueData?.league;
  const previousLeagueValue = leagueDetails?.about ?? '';
  const suggestedLeagueValue = selectedFeedback?.content || '';
  const { originalText: highlightedLeaguePrevious, newText: highlightedLeagueSuggested } =
    getTextDifferences(previousLeagueValue, suggestedLeagueValue);

  // Location diff
  const locationDetails = locationData?.location;
  const locationFieldKey = selectedFeedback?.field
    ? feedbackFieldToKey(selectedFeedback.field)
    : '';
  const locationFieldLabel = selectedFeedback?.field
    ? feedbackFieldToLabel(selectedFeedback.field)
    : 'Unknown Field';
  const rawPreviousLocationValue =
    locationFieldKey && locationDetails
      ? (locationDetails as Record<string, unknown>)[locationFieldKey]
      : null;
  const previousLocationValue =
    rawPreviousLocationValue != null ? String(rawPreviousLocationValue) : '';
  const suggestedLocationValue = selectedFeedback?.content || '';
  const { originalText: highlightedLocationPrevious, newText: highlightedLocationSuggested } =
    getTextDifferences(previousLocationValue, suggestedLocationValue);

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
  }, [opened, highlightedPrevious, highlightedSuggested, highlightedEmceePrevious, highlightedEmceeSuggested, highlightedLeaguePrevious, highlightedLeagueSuggested, highlightedLocationPrevious, highlightedLocationSuggested]);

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
      ) : selectedFeedback?.page?.toLowerCase() === 'league' ? (
        <Box>
          <Title order={3} mb="md" c="white">
            League About Update
          </Title>

          {isLeagueLoading ? (
            <Loader size="sm" />
          ) : !previousLeagueValue ? (
            <Box>
              <Text size="sm" fw={500} mb="xs">
                Field to Add:{' '}
                <Text span c="yellow" fw={700}>
                  About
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
                {suggestedLeagueValue || 'No content provided'}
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
                    __html: highlightedLeaguePrevious || 'No previous version available',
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
                    __html: highlightedLeagueSuggested || 'No suggested version available',
                  }}
                />
              </Grid.Col>
            </Grid>
          )}

          <Group justify="flex-end" mt="md">
            <Button
              color="green"
              onClick={handleApproveAndApplyLeagueChanges}
              loading={isUpdatingLeague || isUpdatingStatus}
              disabled={
                !selectedFeedback?.pageId || !selectedFeedback?.content || !selectedFeedback?.field
              }
            >
              Approve and Apply Changes
            </Button>
          </Group>
        </Box>
      ) : selectedFeedback?.page?.toLowerCase() === 'location' ? (
        <Box>
          <Title order={3} mb="md" c="white">
            Location {locationFieldLabel} Update
          </Title>

          {isLocationLoading ? (
            <Loader size="sm" />
          ) : !previousLocationValue ? (
            <Box>
              <Text size="sm" fw={500} mb="xs">
                Field to Add:{' '}
                <Text span c="yellow" fw={700}>
                  {locationFieldLabel}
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
                {suggestedLocationValue || 'No content provided'}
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
                    __html: highlightedLocationPrevious || 'No previous version available',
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
                    __html: highlightedLocationSuggested || 'No suggested version available',
                  }}
                />
              </Grid.Col>
            </Grid>
          )}

          <Group justify="flex-end" mt="md">
            <Button
              color="green"
              onClick={handleApproveAndApplyLocationChanges}
              loading={isUpdatingLocation || isUpdatingStatus}
              disabled={
                !selectedFeedback?.pageId || !selectedFeedback?.content || !selectedFeedback?.field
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
