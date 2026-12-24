import { useEffect, useRef } from 'react';
import { unslugify } from 'largs-utils';
import { Box, Button, Grid, Group, Loader, Modal, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useBattleQuery, useUpdateBattleFlags } from '@/api/battles';
import { useEmceeQuery, useSaveEmcee, type EmceeInput } from '@/api/emcees';
import { useUpdateFeedbackStatus } from '@/api/feedbacks';
import { useLeagueQuery, useSaveLeague, type LeagueInput } from '@/api/leagues';
import { useLocationQuery, useSaveLocation, type LocationInput } from '@/api/locations';
import { AvatarReview } from '@/pages/Feedbacks/components/AvatarReview';
import { CorrectionReview } from '@/pages/Feedbacks/components/CorrectionReview';
import { LineCorrectionReview } from '@/pages/Feedbacks/components/LineCorrectionReview';
import { useFeedback } from '@/pages/Feedbacks/store/useFeedback';
import { getTextDifferences } from '@/utils/getTextDifferences';
import { handleApiError } from '@/utils/handleApiError';
import { showErrorToast } from '@/utils/showErrorToast';
import { showSuccessToast } from '@/utils/showSuccessToast';

/** Feedback fields are stored camelCase (`shortDescription`); legacy rows may be SHORT_DESCRIPTION. */
const feedbackFieldToKey = (field: string) =>
  field.includes('_') || field === field.toUpperCase()
    ? field.toLowerCase().replace(/_([a-z])/g, (_: string, c: string) => c.toUpperCase())
    : field;

const feedbackFieldToLabel = (field: string) => {
  const words = feedbackFieldToKey(field)
    .replace(/([A-Z])/g, ' $1')
    .trim()
    .split(' ');
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
};

/**
 * The column a suggestion replaces. Emcee hometowns arrive as JSON
 * (`[{ city, province }]`); the region is derived from the province on save.
 */
const toFieldInput = (fieldKey: string, content: string) => {
  if (fieldKey === 'hometown') {
    const parsed = JSON.parse(content);
    return { hometown: Array.isArray(parsed) ? parsed : [parsed] };
  }
  return { [fieldKey]: content };
};

export function FeedbackModal() {
  const opened = useFeedback((e) => e.openModal);
  const selectedFeedback = useFeedback((e) => e.selectedFeedback);
  const reset = useFeedback((e) => e.resetFeedbackStore);

  const pageId = selectedFeedback?.pageId || '';
  const page = selectedFeedback?.page?.toLowerCase();
  const isWithdrawn = selectedFeedback?.status === 'withdrawn';
  const battleCorrectionKind =
    page === 'battle' &&
    (selectedFeedback?.field === 'matchup' || selectedFeedback?.field === 'facts')
      ? selectedFeedback.field
      : null;
  const isAvatar = page === 'emcee' && selectedFeedback?.field === 'image';
  const isLocationFacts = page === 'location' && selectedFeedback?.field === 'facts';
  const correctionKind =
    page === 'event'
      ? 'event'
      : page === 'tournament'
        ? 'tournament'
        : isLocationFacts
          ? 'location'
          : battleCorrectionKind;

  const { data: battle, isLoading: isBattleLoading } = useBattleQuery(pageId, {
    enabled: page === 'battle' && !battleCorrectionKind && Boolean(pageId),
  });

  const { data: emceeDetails, isLoading: isEmceeLoading } = useEmceeQuery(pageId, {
    enabled: page === 'emcee' && !isAvatar && Boolean(pageId),
  });

  const { data: leagueDetails, isLoading: isLeagueLoading } = useLeagueQuery(pageId, {
    enabled: page === 'league' && Boolean(pageId),
  });

  const { data: locationDetails, isLoading: isLocationLoading } = useLocationQuery(pageId, {
    enabled: page === 'location' && !isLocationFacts && Boolean(pageId),
  });

  const { mutateAsync: updateBattleFlags, isPending: isUpdatingVerse } = useUpdateBattleFlags();
  const { mutateAsync: saveEmcee, isPending: isUpdatingEmcee } = useSaveEmcee();
  const { mutateAsync: saveLeague, isPending: isUpdatingLeague } = useSaveLeague();
  const { mutateAsync: saveLocation, isPending: isUpdatingLocation } = useSaveLocation();
  const { mutateAsync: updateFeedbackStatus, isPending: isUpdatingStatus } =
    useUpdateFeedbackStatus();

  // The API credited the feedback's author as `updatedBy`; audit columns are now
  // stamped from the signed-in admin by trigger, so the admin is recorded instead.

  const approve = async (apply: () => Promise<void>) => {
    if (!selectedFeedback) {
      return;
    }
    try {
      await apply();
      await updateFeedbackStatus({ id: selectedFeedback.id, status: 'approved' });
      showSuccessToast('Feedback approved and changes applied successfully');
      reset();
    } catch (error) {
      handleApiError(error, 'Error approving feedback and applying changes');
    }
  };

  const handleApproveAndApplyChanges = () => {
    if (!selectedFeedback?.pageId || !selectedFeedback?.content) {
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
      onConfirm: () =>
        approve(async () => {
          await updateBattleFlags({
            id: selectedFeedback.pageId,
            input: { verse: selectedFeedback.content },
          });
        }),
    });
  };

  const handleApproveAndApplyEmceeChanges = () => {
    if (!selectedFeedback?.pageId || !selectedFeedback?.content || !selectedFeedback?.field) {
      showErrorToast('Missing required feedback data');
      return;
    }
    const field = selectedFeedback.field;

    modals.openConfirmModal({
      title: 'Approve and Apply Changes',
      children: (
        <Text size="sm">
          Are you sure you want to approve this feedback and apply the changes to the emcee&apos;s{' '}
          {feedbackFieldToLabel(field)} field? This action will update the emcee profile and mark
          the feedback as approved.
        </Text>
      ),
      labels: { confirm: 'Approve and Apply', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: () =>
        approve(async () => {
          await saveEmcee({
            id: selectedFeedback.pageId,
            input: toFieldInput(
              feedbackFieldToKey(field),
              selectedFeedback.content
            ) as Partial<EmceeInput>,
          });
        }),
    });
  };

  const previousVersion = battle?.verse || '';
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
    const field = selectedFeedback.field;

    modals.openConfirmModal({
      title: 'Approve and Apply Changes',
      children: (
        <Text size="sm">
          Are you sure you want to approve this feedback and apply the changes to the league&apos;s{' '}
          {feedbackFieldToLabel(field)} field? This action will update the league and mark the
          feedback as approved.
        </Text>
      ),
      labels: { confirm: 'Approve and Apply', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: () =>
        approve(async () => {
          await saveLeague({
            id: selectedFeedback.pageId,
            input: toFieldInput(
              feedbackFieldToKey(field),
              selectedFeedback.content
            ) as Partial<LeagueInput>,
          });
        }),
    });
  };

  const handleApproveAndApplyLocationChanges = () => {
    if (!selectedFeedback?.pageId || !selectedFeedback?.content || !selectedFeedback?.field) {
      showErrorToast('Missing required feedback data');
      return;
    }
    const field = selectedFeedback.field;

    modals.openConfirmModal({
      title: 'Approve and Apply Changes',
      children: (
        <Text size="sm">
          Are you sure you want to approve this feedback and apply the changes to the
          location&apos;s {feedbackFieldToLabel(field)} field? This action will update the location
          and mark the feedback as approved.
        </Text>
      ),
      labels: { confirm: 'Approve and Apply', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: () =>
        approve(async () => {
          await saveLocation({
            id: selectedFeedback.pageId,
            input: toFieldInput(
              feedbackFieldToKey(field),
              selectedFeedback.content
            ) as Partial<LocationInput>,
          });
        }),
    });
  };

  const emceeFieldKey = selectedFeedback?.field ? feedbackFieldToKey(selectedFeedback.field) : '';
  const emceeFieldLabel = selectedFeedback?.field
    ? feedbackFieldToLabel(selectedFeedback.field)
    : 'Unknown Field';

  const rawPreviousEmceeValue =
    emceeFieldKey && emceeDetails
      ? (emceeDetails as unknown as Record<string, unknown>)[emceeFieldKey]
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
  const previousLeagueValue = leagueDetails?.about ?? '';
  const suggestedLeagueValue = selectedFeedback?.content || '';
  const { originalText: highlightedLeaguePrevious, newText: highlightedLeagueSuggested } =
    getTextDifferences(previousLeagueValue, suggestedLeagueValue);

  // Location diff
  const locationFieldKey = selectedFeedback?.field
    ? feedbackFieldToKey(selectedFeedback.field)
    : '';
  const locationFieldLabel = selectedFeedback?.field
    ? feedbackFieldToLabel(selectedFeedback.field)
    : 'Unknown Field';
  const rawPreviousLocationValue =
    locationFieldKey && locationDetails
      ? (locationDetails as unknown as Record<string, unknown>)[locationFieldKey]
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
  }, [
    opened,
    highlightedPrevious,
    highlightedSuggested,
    highlightedEmceePrevious,
    highlightedEmceeSuggested,
    highlightedLeaguePrevious,
    highlightedLeagueSuggested,
    highlightedLocationPrevious,
    highlightedLocationSuggested,
  ]);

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
      {isWithdrawn && (
        <Text c="dimmed" mb="md">
          The sender withdrew this feedback, so it can no longer be approved or rejected.
        </Text>
      )}
      {selectedFeedback && correctionKind ? (
        <CorrectionReview kind={correctionKind} feedback={selectedFeedback} onDone={reset} />
      ) : selectedFeedback && isAvatar ? (
        <AvatarReview feedback={selectedFeedback} onDone={reset} />
      ) : selectedFeedback?.page?.toLowerCase() === 'battle' ? (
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
                disabled={isWithdrawn || !selectedFeedback?.pageId || !selectedFeedback?.content}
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
                isWithdrawn ||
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
                isWithdrawn ||
                !selectedFeedback?.pageId ||
                !selectedFeedback?.content ||
                !selectedFeedback?.field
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
                isWithdrawn ||
                !selectedFeedback?.pageId ||
                !selectedFeedback?.content ||
                !selectedFeedback?.field
              }
            >
              Approve and Apply Changes
            </Button>
          </Group>
        </Box>
      ) : selectedFeedback?.page?.toLowerCase() === 'verse' ? (
        <LineCorrectionReview feedback={selectedFeedback} onDone={reset} />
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
