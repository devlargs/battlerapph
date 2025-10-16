import { useEffect, useMemo } from 'react';
import { LuMail, LuUser } from 'react-icons/lu';
import { Badge, Box, Button, Group, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { ContactModal } from '@/components/@lib/modals/ContactModal';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import {
  GetContactsQuery,
  useArchiveContactMutation,
  useDeleteContactMutation,
  useGetContactsQuery,
} from '@/graphql/generated/types';
import { ContactSortBy, useContact } from '@/pages/Contacts/store/useContact';
import { formatDate } from '@/utils/global';
import { queryClient } from '@/utils/queryClient';
import { showErrorToast } from '@/utils/showErrorToast';
import { showSuccessToast } from '@/utils/showSuccessToast';

type ContactNode = NonNullable<NonNullable<GetContactsQuery['contacts']>['edges'][number]['node']>;

export function ContactsTable() {
  const limit = useContact((e) => e.limit);
  const page = useContact((e) => e.page);
  const sortBy = useContact((e) => e.sortBy);
  const sortOrder = useContact((e) => e.sortOrder);
  const archivedFilter = useContact((e) => e.archivedFilter);
  const setPage = useContact((e) => e.setPage);
  const setSortBy = useContact((e) => e.setSortBy);
  const setSortOrder = useContact((e) => e.setSortOrder);
  const setOpenModal = useContact((e) => e.setOpenModal);
  const setSelectedContact = useContact((e) => e.setSelectedContact);

  const filters = {
    limit,
    page,
    ...(archivedFilter !== undefined && {
      archived: archivedFilter,
    }),
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useGetContactsQuery({
    filters,
  });

  const { mutateAsync: archiveContactMutation } = useArchiveContactMutation();
  const { mutateAsync: deleteContactMutation } = useDeleteContactMutation();

  const contacts = data?.contacts ? data?.contacts.edges.map((q) => q.node) : [];
  const pageInfo = data?.contacts.pageInfo;

  const getFullName = (contact: ContactNode) => {
    return `${contact.firstName} ${contact.lastName}`.trim();
  };

  const truncateMessage = (message: string, maxLength: number = 50) => {
    if (message.length <= maxLength) return message;
    return `${message.substring(0, maxLength)}...`;
  };

  const handleArchiveContact = (id: string) => {
    modals.openConfirmModal({
      title: 'Archive Contact',
      children: (
        <Text size="sm">
          Are you sure you want to archive this contact? This will mark the contact as archived.
        </Text>
      ),
      labels: { confirm: 'Archive', cancel: 'Cancel' },
      confirmProps: { color: 'orange' },
      onConfirm: async () => {
        try {
          await archiveContactMutation({ id });
          await queryClient.invalidateQueries({ queryKey: ['getContacts'] });
          showSuccessToast('Contact archived successfully');
        } catch (error) {
          showErrorToast('Error archiving contact');
        }
      },
    });
  };

  const handleDeleteContact = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete Contact',
      children: (
        <Text size="sm">
          Are you sure you want to delete this contact? This action cannot be undone.
        </Text>
      ),
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await deleteContactMutation({ id });
          await queryClient.invalidateQueries({ queryKey: ['getContacts'] });
          showSuccessToast('Contact deleted successfully');
        } catch (error) {
          showErrorToast('Error deleting contact');
        }
      },
    });
  };

  const columns: Column<ContactNode>[] = [
    {
      title: 'Full Name',
      accessor: 'firstName',
      sortable: true,
      render: (row) => (
        <Group gap={6}>
          <LuUser size={14} />
          <Text size="sm">{getFullName(row)}</Text>
        </Group>
      ),
    },
    {
      title: 'Email Address',
      accessor: 'emailAddress',
      sortable: true,
      render: (row) => (
        <Group gap={6}>
          <LuMail size={14} />
          <Text size="sm">{row.emailAddress}</Text>
        </Group>
      ),
    },
    {
      title: 'Message',
      accessor: 'concern',
      render: (row) => (
        <Text size="sm" c="dimmed">
          {truncateMessage(row.concern)}
        </Text>
      ),
    },
    {
      title: 'Status',
      accessor: 'archived',
      sortable: true,
      render: (row) => (
        <Badge color={row.archived ? 'red' : 'green'} variant="light" size="sm">
          {row.archived ? 'Archived' : 'Active'}
        </Badge>
      ),
    },
    {
      title: 'Ip Address',
      accessor: 'ipAddress',
      sortable: false,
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
          <Button
            size="compact-xs"
            color="blue"
            onClick={() => {
              setSelectedContact(row);
              setOpenModal(true);
            }}
          >
            View
          </Button>
          {!row.archived && (
            <Button size="compact-xs" color="orange" onClick={() => handleArchiveContact(row._id)}>
              Archive
            </Button>
          )}
          <Button size="compact-xs" color="red" onClick={() => handleDeleteContact(row._id)}>
            Delete
          </Button>
        </Box>
      ),
    },
  ];

  useEffect(() => setPage(1), [archivedFilter]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      {isLoading || isFetching ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={contacts}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="No contacts found. Contacts will appear here when users submit them from the website."
          sortKey={sortBy as keyof ContactNode}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as ContactSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {contacts.length && !isLoading && !isFetching ? (
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      ) : null}

      <ContactModal />
    </>
  );
}
