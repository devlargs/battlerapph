import { VersesTable } from '@/components/@lib/tables/VersesTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';

export function Verses() {
  return (
    <>
      <PageHeader title="Verses" />
      <VersesTable />
    </>
  );
}
