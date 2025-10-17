import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart } from '@mantine/charts';
import { Box, Flex, Loader, Title } from '@mantine/core';
import {
  CollectionStats,
  GetDevStatsQuery,
  useGetDevStatsQuery,
  useGetUserRoleQuery,
} from '@/graphql/generated/types';
import { useLoginStore } from '@/pages/Auth/store/useLogin';

export function DevStats() {
  const { data, isLoading, isFetching } = useGetDevStatsQuery();
  const currentUser = useLoginStore((e) => e.currentUser);
  const navigate = useNavigate();
  const { data: userRole } = useGetUserRoleQuery({ id: currentUser?.id ?? '' });

  const transformDevStatsToChartData = (
    devStats: NonNullable<GetDevStatsQuery['devStats']>,
    tallying: boolean
  ) => {
    const data = (Object.entries(devStats) as [keyof typeof devStats, CollectionStats][]).map(
      ([key, value]) => {
        const images = value.imagesCount;
        return {
          name: key.charAt(0).toUpperCase() + key.slice(1),
          MongoDB: images.mongodb,
          S3: images.s3,
          tally: images.tally,
        };
      }
    );

    return data.filter((item) => item.tally === tallying);
  };

  useEffect(() => {
    if (userRole?.getUserRole?.role !== 'superadmin') {
      navigate('/admin');
    }
  }, [userRole]);

  if (isLoading || isFetching) {
    return <Loader />;
  }

  const tallyingChartData = data?.devStats ? transformDevStatsToChartData(data.devStats, true) : [];
  const notTallyingChartData = data?.devStats
    ? transformDevStatsToChartData(data.devStats, false)
    : [];

  return (
    <div>
      <Title order={3} mb="xl">
        Dev Stats
      </Title>

      <Flex gap="xl" wrap="wrap">
        <Box flex="1">
          <h3>Mismatch S3 and MongoDB Images</h3>
          <BarChart
            h={300}
            data={notTallyingChartData}
            dataKey="name"
            series={[
              { name: 'MongoDB', color: 'red.2' },
              { name: 'S3', color: 'red.8' },
            ]}
            tickLine="y"
          />
        </Box>

        <Box flex="1">
          <h3>Tallying Collections</h3>
          <BarChart
            h={300}
            data={tallyingChartData}
            dataKey="name"
            series={[
              { name: 'MongoDB', color: 'green.2' },
              { name: 'S3', color: 'green.8' },
            ]}
            tickLine="y"
          />
        </Box>
      </Flex>
    </div>
  );
}
