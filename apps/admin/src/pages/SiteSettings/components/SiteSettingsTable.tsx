import { Box, Button, Group, Loader, Text } from '@mantine/core';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { GetAllSiteSettingsQuery, useGetAllSiteSettingsQuery } from '@/graphql/generated/types';
import { useSiteSettings } from '@/store/useSiteSettingsData';
import { formatSettingName } from '@/utils/formatSettingName';
import { formatDate } from '@/utils/global';

type SiteSettingNode = NonNullable<NonNullable<GetAllSiteSettingsQuery['siteSettings']>[number]>;

export function SiteSettingsTable() {
  const { data, isLoading, isFetching } = useGetAllSiteSettingsQuery();
  const setSelectedSiteSetting = useSiteSettings((e) => e.setSelectedSiteSetting);
  const setOpenViewModal = useSiteSettings((e) => e.setOpenViewModal);
  const setOpenUpdateModal = useSiteSettings((e) => e.setOpenUpdateModal);

  const siteSettings = data?.siteSettings || [];

  const handleView = (siteSetting: SiteSettingNode) => {
    setSelectedSiteSetting(siteSetting);
    setOpenViewModal(true);
  };

  const handleUpdate = (siteSetting: SiteSettingNode) => {
    setSelectedSiteSetting(siteSetting);
    setOpenUpdateModal(true);
  };

  const columns: Column<SiteSettingNode>[] = [
    {
      title: 'Name',
      accessor: 'type',
      render: (row) => (
        <Group gap={6}>
          <Text size="sm" fw={500}>
            {formatSettingName(row.type)}
          </Text>
        </Group>
      ),
    },
    {
      title: 'Updated',
      accessor: 'updatedAt',
      render: (row) => (
        <Text size="sm" c="dimmed">
          {formatDate(row.updatedAt)}
        </Text>
      ),
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button size="compact-xs" color="blue" onClick={() => handleView(row)}>
            View
          </Button>
          <Button size="compact-xs" color="green" onClick={() => handleUpdate(row)}>
            Update
          </Button>
        </Box>
      ),
    },
  ];

  return (
    <>
      {isLoading || isFetching ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={siteSettings}
          isLoading={isLoading}
          limit={siteSettings.length}
          emptyMessage="No site settings found."
        />
      )}
    </>
  );
}
