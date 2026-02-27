import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import {
  FeedbackStatus,
  GetFeedbacksQuery,
  useGetFeedbacksQuery,
  useUpdateFeedbackStatusMutation,
} from '@/graphql/generated/types';
import { formatDate } from '@/utils/global';
import { queryClient } from '@/utils/queryClient';
import { showErrorToast } from '@/utils/showErrorToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { Badge, Box, Button, Group, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { unslugify } from 'largs-utils';
import { useEffect, useMemo } from 'react';
import { LuGlobe, LuUser } from 'react-icons/lu';
import { FeedbackSortBy, useFeedback } from '../store/useFeedback';
import { FeedbackModal } from './FeedbackModal';

type FeedbackNode = NonNullable<
  NonNullable<GetFeedbacksQuery['feedbacks']>['edges'][number]['node']
> & {
  field?: string | null;
};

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

  const filters = {
    limit,
    page,
    ...(pageFilter && {
      pageFilter: pageFilter as any,
    }),
    ...(statusFilter && {
      status: statusFilter,
    }),
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useGetFeedbacksQuery({
    filters,
  });

  const { mutateAsync: updateStatusMutation } = useUpdateFeedbackStatusMutation();

  const feedbacks = data?.feedbacks ? data?.feedbacks.edges.map((q) => q.node) : [];
  const pageInfo = data?.feedbacks.pageInfo;

  const getUserDisplayName = (createdBy: FeedbackNode['createdBy']) => {
    if (!createdBy) return 'Anonymous';
    return `${createdBy.firstName} ${createdBy.lastName}`.trim();
  };

  const getPageBadgeColor = (page: string) => {
    const pageLower = page.toLowerCase();
    if (pageLower.includes('home')) return 'blue';
    if (pageLower.includes('battle')) return 'red';
    if (pageLower.includes('event')) return 'green';
    if (pageLower.includes('league')) return 'purple';
    if (pageLower.includes('emcee')) return 'orange';
    return 'gray';
  };

  const getStatusBadgeColor = (status: FeedbackStatus) => {
    switch (status) {
      case FeedbackStatus.Pending:
        return 'yellow';
      case FeedbackStatus.Approved:
        return 'green';
      case FeedbackStatus.Rejected:
        return 'red';
      default:
        return 'gray';
    }
  };

  const handleRejectFeedback = (id: string) => {
    modals.openConfirmModal({
      title: 'Reject Feedback',
      children: (
        <Text size="sm">
          Are you sure you want to reject this feedback? This will mark the feedback as rejected.
        </Text>
      ),
      labels: { confirm: 'Reject', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await updateStatusMutation({
            id,
            status: FeedbackStatus.Rejected,
          });
          await queryClient.invalidateQueries({
            predicate: (query) => {
              const baseKey = useGetFeedbacksQuery.getKey();
              return query.queryKey[0] === baseKey[0];
            },
            type: 'all',
          });
          showSuccessToast('Feedback rejected successfully');
        } catch (error) {
          showErrorToast('Error rejecting feedback');
        }
      },
    });
  };

  const columns: Column<FeedbackNode>[] = [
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
          {row.field || 'N/A'}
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
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          {row.status !== FeedbackStatus.Rejected && (
            <Button size="compact-xs" color="red" onClick={() => handleRejectFeedback(row._id)}>
              Reject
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
      ),
    },
  ];

  useEffect(() => setPage(1), [pageFilter, userFilter, statusFilter]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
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
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      ) : null}

      <FeedbackModal />
    </>
  );
}
