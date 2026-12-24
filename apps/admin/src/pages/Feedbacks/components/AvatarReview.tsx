import { useState } from 'react';
import {
  Alert,
  Anchor,
  Box,
  Button,
  FileButton,
  Grid,
  Group,
  Image,
  Loader,
  Text,
  Title,
} from '@mantine/core';
import { IMAGE_MIME_TYPE } from '@mantine/dropzone';
import { modals } from '@mantine/modals';
import { useEmceeQuery } from '@/api/emcees';
import { useUpdateFeedbackStatus, type Feedback } from '@/api/feedbacks';
import {
  isPictureLink,
  useApplySuggestedPicture,
  useSuggestedPictureQuery,
} from '@/api/suggestedPictures';
import { getErrorMessage } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';

const PANEL = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid var(--mantine-color-dark-4)',
  borderRadius: 'var(--mantine-radius-sm)',
  backgroundColor: 'var(--mantine-color-dark-7)',
  minHeight: '240px',
};

function Picture({ src, alt, missing }: { src?: string | null; alt: string; missing: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return (
    <Box p="md" style={PANEL}>
      {src && src !== failedSrc ? (
        <Image
          src={src}
          alt={alt}
          fit="contain"
          mah={420}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <Text size="sm" c="dimmed">
          {src ? 'This picture does not open' : missing}
        </Text>
      )}
    </Box>
  );
}

export function AvatarReview({ feedback, onDone }: { feedback: Feedback; onDone: () => void }) {
  const [problem, setProblem] = useState<string | null>(null);
  const { data: emcee, isLoading } = useEmceeQuery(feedback.pageId, {
    enabled: Boolean(feedback.pageId),
  });
  const suggested = useSuggestedPictureQuery(feedback.content);
  const { mutateAsync: applyPicture, isPending: isApplying } = useApplySuggestedPicture();
  const { mutateAsync: updateStatus, isPending: isUpdating } = useUpdateFeedbackStatus();

  if (isLoading || suggested.isLoading) {
    return <Loader size="sm" />;
  }

  const isLink = isPictureLink(feedback.content);
  const isBusy = isApplying || isUpdating;

  const approve = async (savedCopy?: File) => {
    if (!emcee) {
      return;
    }
    setProblem(null);
    try {
      await applyPicture({ emcee, content: feedback.content, savedCopy });
      await updateStatus({ id: feedback.id, status: 'approved' });
      showSuccessToast('Avatar approved and applied');
      onDone();
    } catch (error) {
      setProblem(getErrorMessage(error, 'Could not apply the avatar'));
    }
  };

  const confirmApprove = () =>
    modals.openConfirmModal({
      title: 'Approve and apply avatar',
      children: (
        <Text size="sm">
          The suggested picture replaces {emcee?.alias}&apos;s picture on the site and the feedback
          is marked approved.
        </Text>
      ),
      labels: { confirm: 'Approve and apply', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: () => approve(),
    });

  return (
    <Box>
      <Title order={3} mb={4} c="white">
        Avatar suggestion
      </Title>
      <Text size="sm" c="dimmed" mb="md">
        {emcee?.alias ?? 'This emcee no longer exists'}
      </Text>

      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Text size="sm" fw={500} mb="xs" c="red">
            Current picture
          </Text>
          <Picture
            src={emcee?.image || emcee?.imageSource}
            alt="Current avatar"
            missing="No picture yet"
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Text size="sm" fw={500} mb="xs" c="green">
            Suggested picture
          </Text>
          <Picture
            src={suggested.data}
            alt="Suggested avatar"
            missing="This picture can no longer be loaded"
          />
          {isLink ? (
            <Anchor
              href={feedback.content}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              mt="xs"
              display="block"
              style={{ overflowWrap: 'anywhere' }}
            >
              {feedback.content}
            </Anchor>
          ) : null}
        </Grid.Col>
      </Grid>

      {problem ? (
        <Alert color="red" mt="md" title="The avatar was not applied">
          <Text size="sm">{problem}</Text>
          {isLink ? (
            <>
              <Text size="sm" mt={4}>
                Some sites block downloads. Open the link, save the picture, then upload that copy
                here.
              </Text>
              <FileButton
                accept={IMAGE_MIME_TYPE.join(',')}
                onChange={(file) => file && void approve(file)}
              >
                {(props) => (
                  <Button {...props} size="xs" mt="sm" loading={isBusy}>
                    Upload saved copy and approve
                  </Button>
                )}
              </FileButton>
            </>
          ) : null}
        </Alert>
      ) : null}

      {feedback.status === 'pending' ? (
        <Group justify="flex-end" mt="md">
          <Button
            color="green"
            onClick={confirmApprove}
            loading={isBusy}
            disabled={!emcee || !suggested.data}
          >
            Approve and Apply Changes
          </Button>
        </Group>
      ) : null}
    </Box>
  );
}
