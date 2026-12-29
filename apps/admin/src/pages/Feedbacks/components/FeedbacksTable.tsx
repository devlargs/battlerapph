import { useEffect, useMemo, useState } from 'react';
import { unslugify } from 'largs-utils';
import { LuGlobe, LuUser } from 'react-icons/lu';
import { Badge, Box, Button, Checkbox, Group, Loader, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  useFeedbacksQuery,
  useReviewLineCorrections,
  useUpdateFeedbackStatus,
  type Feedback,
} from '@/api/feedbacks';
import { fetchVenueCorrection, suggestedVenueName } from '@/api/venueCorrections';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import type { FeedbackPage, FeedbackStatus } from '@/types/database';
import { formatDate } from '@/utils/global';
import { handleApiError } from '@/utils/handleApiError';
import { parseLineCorrection } from '@/utils/lineCorrection';
import { showSuccessToast } from '@/utils/showSuccessToast';
import {
  acceptSummary,
  feedbackKind,
  useAcceptFeedback,
  type ReviewedFeedback,
} from '../lib/acceptFeedback';
import { FeedbackSortBy, useFeedback } from '../store/useFeedback';
import { BulkReviewBar, type BulkAction } from './BulkReviewBar';
import { BulkReviewModal, rowLabel } from './BulkReviewModal';
import { FeedbackModal } from './FeedbackModal';

type FeedbackNode = Feedback;

export function FeedbacksTable() {
  const limit = useFeedback((e) => e.limit);
  const page = useFeedback((e) => e.page);
  const sortBy = useFeedback((e) => e.sortBy);
  const sortOrder = useFeedback((e) => e.sortOrder);
  const pageFilter = useFeedback((e) => e.pageFilter);
  const userFilter = useFeedback((e) => e.userFilter);
  const statusFilter = useFeedback((e) => e.statusFilter);
  const setPage = useFeedback((e) => e.setPage);
  const setSortBy = useFeedback((e) => e.setSortBy);
  const setSortOrder = useFeedback((e) => e.setSortOrder);
  const setOpenModal = useFeedback((e) => e.setOpenModal);
  const setSelectedFeedback = useFeedback((e) => e.setSelectedFeedback);

  const [checkingId, setCheckingId] = useState<string | null>(null);
  // Every row whose accept is in flight; several can run at once.
  const [acceptingIds, setAcceptingIds] = useState<ReadonlySet<string>>(new Set());
  const [reviewedBefore, setReviewedBefore] = useState(0);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [bulkAction, setBulkAction] = useState<BulkAction | null>(null);

  const { data, isLoading, isFetching } = useFeedbacksQuery({
    limit,
    page,
    pageFilter: (pageFilter || undefined) as FeedbackPage | undefined,
    createdBy: userFilter || undefined,
    status: statusFilter || undefined,
    sortBy,
    sortOrder,
    reviewedBefore: page > 1 && reviewedBefore ? reviewedBefore : undefined,
  });

  const { mutateAsync: updateStatusMutation } = useUpdateFeedbackStatus();
  const { mutateAsync: reviewLines } = useReviewLineCorrections();
  const { mutateAsync: acceptMutation } = useAcceptFeedback();

  const feedbacks = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  // Only pending rows on this page can be picked; a row reviewed meanwhile drops out.
  const pendingRows = feedbacks.filter((row) => row.status === 'pending');
  const pickedRows = pendingRows.filter((row) => picked.has(row.id));
  const allPicked = pendingRows.length > 0 && pickedRows.length === pendingRows.length;

  const togglePicked = (id: string) =>
    setPicked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const clearPicked = () => setPicked(new Set());

  const goToPage = (next: number) => {
    const reviewedHere = statusFilter
      ? feedbacks.filter((item) => item.status !== statusFilter).length
      : 0;
    const before = page > 1 ? reviewedBefore : 0;
    setReviewedBefore(next > page ? before + reviewedHere : 0);
    setPage(next);
  };

  const getUserDisplayName = (createdBy: FeedbackNode['createdBy']) => {
    if (!createdBy) return 'Anonymous';
    return `${createdBy.firstName} ${createdBy.lastName}`.trim();
  };

  const getPageBadgeColor = (page: string) => {
    const pageLower = page.toLowerCase();
    if (pageLower.includes('home')) return 'blue';
    if (pageLower.includes('battle')) return 'red';
    if (pageLower.includes('tournament')) return 'yellow';
    if (pageLower.includes('event')) return 'green';
    if (pageLower.includes('league')) return 'purple';
    if (pageLower.includes('emcee')) return 'orange';
    return 'gray';
  };

  const getStatusBadgeColor = (status: FeedbackStatus) => {
    switch (status) {
      case 'pending':
        return 'yellow';
      case 'approved':
        return 'green';
      case 'rejected':
        return 'red';
      default:
        return 'gray';
    }
  };

  const handleRejectFeedback = (feedback: FeedbackNode) => {
    const { id, pageId, status, items } = feedback;
    const isLine = feedbackKind(feedback) === 'line';
    modals.openConfirmModal({
      title: 'Reject Feedback',
      children: (
        <Text size="sm">
          {items.length > 1
            ? `Are you sure you want to reject these ${items.length} corrections? No line changes.`
            : 'Are you sure you want to reject this feedback? This will mark the feedback as rejected.'}
        </Text>
      ),
      labels: { confirm: 'Reject', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          if (isLine && status === 'pending') {
            await reviewLines({
              battleId: pageId,
              decisions: items.map((item) => ({ id: item.id, decision: 'reject' })),
            });
          } else {
            await updateStatusMutation({
              id,
              ids: items.map((item) => item.id),
              status: 'rejected',
            });
          }
          showSuccessToast('Feedback rejected successfully');
        } catch (error) {
          handleApiError(error, 'Error rejecting feedback');
        }
      },
    });
  };

  const handleAcceptFeedback = async (feedback: FeedbackNode) => {
    if (!suggestedVenueName(feedback)) {
      confirmAccept(feedback);
      return;
    }
    setCheckingId(feedback.id);
    try {
      confirmAccept({ ...feedback, venue: await fetchVenueCorrection(feedback) });
    } catch (error) {
      handleApiError(error, 'Could not check the venue');
    } finally {
      setCheckingId(null);
    }
  };

  const confirmAccept = (feedback: ReviewedFeedback) => {
    const lines =
      feedbackKind(feedback) === 'line'
        ? feedback.items.flatMap(({ id, content }) => {
            const line = parseLineCorrection(content);
            return line ? [{ id, ...line }] : [];
          })
        : [];
    modals.openConfirmModal({
      title: 'Accept feedback',
      children: (
        <Stack gap="sm">
          {lines.length ? (
            <Stack gap="md" mah="50vh" style={{ overflowY: 'auto', overflowWrap: 'anywhere' }}>
              {lines.map((line) => (
                <Box key={line.id}>
                  <Text size="xs" c="dimmed">
                    Current line
                  </Text>
                  <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                    {line.original}
                  </Text>
                  <Text size="xs" c="dimmed" mt="xs">
                    Suggested line
                  </Text>
                  <Text size="sm" fw={600} style={{ whiteSpace: 'pre-wrap' }}>
                    {line.suggested}
                  </Text>
                </Box>
              ))}
            </Stack>
          ) : null}
          <Text size="sm">{acceptSummary(feedback)}</Text>
        </Stack>
      ),
      labels: { confirm: 'Accept', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        setAcceptingIds((current) => new Set(current).add(feedback.id));
        try {
          await acceptMutation(feedback);
          showSuccessToast('Feedback accepted');
        } catch (error) {
          handleApiError(error, 'Could not accept the feedback');
        } finally {
          setAcceptingIds((current) => {
            const next = new Set(current);
            next.delete(feedback.id);
            return next;
          });
        }
      },
    });
  };

  const columns: Column<FeedbackNode>[] = [
    {
      title: 'Select',
      accessor: 'select',
      header: (
        <Checkbox
          size="xs"
          aria-label="Pick every pending row on this page"
          checked={allPicked}
          indeterminate={pickedRows.length > 0 && !allPicked}
          disabled={!pendingRows.length}
          onChange={() =>
            setPicked(allPicked ? new Set() : new Set(pendingRows.map((row) => row.id)))
          }
        />
      ),
      render: (row) => (
        <Checkbox
          size="xs"
          aria-label={`Pick ${rowLabel(row)}`}
          checked={row.status === 'pending' && picked.has(row.id)}
          disabled={row.status !== 'pending'}
          onChange={() => togglePicked(row.id)}
        />
      ),
    },
    {
      title: 'Slug',
      accessor: 'slug',
      sortable: true,
      render: (row) => (
        <Text size="sm" c="dimmed">
          {row.slug ? unslugify(row.slug) : 'N/A'}
        </Text>
      ),
    },
    {
      title: 'Page',
      accessor: 'page',
      sortable: true,
      render: (row) => (
        <Badge color={getPageBadgeColor(row.page)} variant="light" size="sm">
          <Group gap={4}>
            <LuGlobe size={12} />
            {row.page}
          </Group>
        </Badge>
      ),
    },
    {
      title: 'Field',
      accessor: 'field' as keyof FeedbackNode,
      render: (row) => (
        <Text size="sm" c="dimmed">
          {feedbackKind(row) === 'line'
            ? `${row.items.length} ${row.items.length === 1 ? 'line' : 'lines'}`
            : row.field || 'N/A'}
        </Text>
      ),
    },
    {
      title: 'Status',
      accessor: 'status',
      sortable: true,
      render: (row) => (
        <Badge color={getStatusBadgeColor(row.status)} variant="light" size="sm">
          {row.status}
        </Badge>
      ),
    },
    {
      title: 'User',
      accessor: 'createdBy',
      render: (row) => (
        <Group gap={6}>
          <LuUser size={14} />
          <Text size="sm">{getUserDisplayName(row.createdBy)}</Text>
        </Group>
      ),
    },
    {
      title: 'IP Address',
      accessor: 'ipAddress',
      render: (row) => (
        <Text size="xs" c="dimmed" ff="monospace">
          {row.ipAddress}
        </Text>
      ),
    },
    {
      title: 'Date',
      accessor: 'createdAt',
      sortable: true,
      render: (row) => formatDate(row.createdAt),
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => {
        const isRowAccepting = checkingId === row.id || acceptingIds.has(row.id);
        return (
          <Box display="flex" style={{ gap: '0.5rem' }}>
            {row.status !== 'rejected' && row.status !== 'withdrawn' && (
              <Button
                size="compact-xs"
                color="red"
                disabled={isRowAccepting}
                onClick={() => handleRejectFeedback(row)}
              >
                Reject
              </Button>
            )}
            {row.status === 'pending' && (
              <Button
                size="compact-xs"
                color="green"
                loading={isRowAccepting}
                onClick={() => void handleAcceptFeedback(row)}
              >
                Accept
              </Button>
            )}
            <Button
              size="compact-xs"
              color="blue"
              onClick={() => {
                setSelectedFeedback(row);
                setOpenModal(true);
              }}
            >
              View
            </Button>
          </Box>
        );
      },
    },
  ];

  useEffect(() => setPage(1), [pageFilter, userFilter, statusFilter]);
  useEffect(() => setPicked(new Set()), [page, limit, sortBy, sortOrder, statusFilter]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      {pickedRows.length && !isLoading && !isFetching ? (
        <BulkReviewBar count={pickedRows.length} onAction={setBulkAction} onClear={clearPicked} />
      ) : null}
      {isLoading || isFetching ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={feedbacks}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="No feedback found. Feedback will appear here when users submit it from the website."
          sortKey={sortBy as keyof Omit<FeedbackNode, 'field'>}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as FeedbackSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {feedbacks.length && !isLoading && !isFetching ? (
        <PaginationControls
          total={totalPages}
          value={page}
          onChange={goToPage}
          totalResults={pageInfo?.totalCount ?? 0}
        />
      ) : null}

      <FeedbackModal />
      <BulkReviewModal
        action={bulkAction}
        rows={pickedRows}
        onClose={() => setBulkAction(null)}
        onApplied={(ids) =>
          setPicked((current) => new Set([...current].filter((id) => !ids.includes(id))))
        }
      />
    </>
  );
}
