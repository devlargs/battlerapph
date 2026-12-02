import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart } from '@mantine/charts';
import { Box, Flex, Loader, Title } from '@mantine/core';
import { useDevStatsQuery } from '@/api/devStats';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';

const label = (collection: string) => collection.charAt(0).toUpperCase() + collection.slice(1);

export function DevStats() {
  const role = useCurrentUserRole();
  const navigate = useNavigate();
  const { data, isLoading, isFetching } = useDevStatsQuery();

  useEffect(() => {
    if (role && role !== 'superadmin') {
      navigate('/admin');
    }
  }, [role]);

  if (isLoading || isFetching) {
    return <Loader />;
  }

  const stats = data ?? [];
  const imageData = stats.map((item) => ({
    name: label(item.collection),
    Rows: item.total,
    'With image': item.withImage,
  }));
  const storageData = stats.map((item) => ({
    name: label(item.collection),
    'Supabase Storage': item.inStorage,
    'Legacy URL': item.withImage - item.inStorage,
  }));

  return (
    <div>
      <Title order={3} mb="xl">
        Dev Stats
      </Title>

      <Flex gap="xl" wrap="wrap">
        <Box flex="1">
          <h3>Rows with an image</h3>
          <BarChart
            h={300}
            data={imageData}
            dataKey="name"
            series={[
              { name: 'Rows', color: 'blue.2' },
              { name: 'With image', color: 'blue.8' },
            ]}
            tickLine="y"
          />
        </Box>

        <Box flex="1">
          <h3>Where the images live</h3>
          <BarChart
            h={300}
            data={storageData}
            dataKey="name"
            type="stacked"
            series={[
              { name: 'Supabase Storage', color: 'green.6' },
              { name: 'Legacy URL', color: 'red.4' },
            ]}
            tickLine="y"
          />
        </Box>
      </Flex>
    </div>
  );
}
