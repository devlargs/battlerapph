import { useEffect, useMemo } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls';
import { SocialMediaLinks } from '@/components/SocialMediaLinks';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import {
  GetFoundersQuery,
  useDeleteFounderMutation,
  useGetFoundersQuery,
} from '@/graphql/generated/types';
import { confirmDelete } from '@/utils/confirmDelete';
import { FounderSortBy, UpdateFounderFormInput, useFounder } from '../store/useFounder';

type FounderNode = NonNullable<NonNullable<GetFoundersQuery['founders']>['edges'][number]['node']>;

export function FoundersTable() {
  const setOpenDrawer = useFounder((e) => e.setOpenDrawer);
  const setDrawerType = useFounder((e) => e.setDrawerType);
  const setUpdateFounderFormValues = useFounder((e) => e.setUpdateFounderFormValues);
  const searchText = useFounder((e) => e.searchValue);
  const limit = useFounder((e) => e.limit);
  const page = useFounder((e) => e.page);
  const setPage = useFounder((e) => e.setPage);

  const sortBy = useFounder((e) => e.sortBy);
  const sortOrder = useFounder((e) => e.sortOrder);
  const setSortBy = useFounder((e) => e.setSortBy);
  const setSortOrder = useFounder((e) => e.setSortOrder);

  const queryKey = useGetFoundersQuery.getKey();

  const filters = {
    limit,
    page,
    ...(searchText && {
      alias: {
        contains: searchText,
      },
    }),
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useGetFoundersQuery({
    filters,
  });

  const { mutateAsync: deleteMutation } = useDeleteFounderMutation();

  const founders = data?.founders ? data?.founders.edges.map((q) => q.node) : [];
  const pageInfo = data?.founders.pageInfo;

  const onUpdate = (founder: Omit<UpdateFounderFormInput, 'updatedBy'>) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateFounderFormValues(founder);
  };

  const columns: Column<FounderNode>[] = [
    { title: 'Alias', accessor: 'alias', sortable: true },
    { title: 'First Name', accessor: 'firstName', sortable: true },
    { title: 'Last Name', accessor: 'lastName', sortable: true },
    {
      title: 'Image',
      accessor: 'image',
      render: (row) => (row.image ? <ImageCardHover src={row.image} /> : null),
    },
    {
      title: 'Social Media',
      accessor: 'facebook',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
          <SocialMediaLinks
            facebook={row.facebook}
            twitter={row.twitter}
            instagram={row.instagram}
            website={row.website}
          />
        </Box>
      ),
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button
            size="compact-xs"
            color="red"
            onClick={() =>
              confirmDelete({ name: 'Founder', id: row._id, deleteMutation, queryKey })
            }
          >
            Delete
          </Button>
          <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
            Update
          </Button>
        </Box>
      ),
    },
  ];

  useEffect(() => setPage(1), [searchText]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      {isLoading || (searchText && isFetching) ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={founders}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="No founders found."
          sortKey={sortBy === 'createdAt' ? undefined : (sortBy as keyof FounderNode)}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as FounderSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {!isLoading && !isFetching && (
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      )}
    </>
  );
}
