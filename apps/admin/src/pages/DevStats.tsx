import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart } from '@mantine/charts';
import { Loader, Title } from '@mantine/core';
import { CollectionStats, GetDevStatsQuery, useGetDevStatsQuery } from '@/graphql/generated/types';
import { useLoginStore } from '@/store/useLogin';

export function DevStats() {
  const { data, isLoading, isFetching } = useGetDevStatsQuery();
  const currentUser = useLoginStore((e) => e.currentUser);
  const navigate = useNavigate();
  const transformDevStatsToChartData = (devStats: NonNullable<GetDevStatsQuery['devStats']>) => {
    return (Object.entries(devStats) as [keyof typeof devStats, CollectionStats][]).map(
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
  };

  useEffect(() => {
    if (currentUser?.role !== 'superadmin') {
      navigate('/admin');
    }
  }, [currentUser]);

  if (isLoading || isFetching) {
    return <Loader />;
  }

  return (
    <div>
      <Title order={3} mb="xl">
        Dev Stats
      </Title>
      <BarChart
        h={300}
        data={data?.devStats ? transformDevStatsToChartData(data.devStats) : []}
        dataKey="name"
        series={[
          { name: 'MongoDB', color: 'blue.6' },
          { name: 'S3', color: 'green.6' },
        ]}
        tickLine="y"
      />
    </div>
  );
}
