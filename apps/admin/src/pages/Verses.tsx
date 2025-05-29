import { VerseModal } from '@/components/@lib/modals/VerseModal';
import { VersesTable } from '@/components/@lib/tables/VersesTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';

export function Verses() {
  return (
    <>
      <VerseModal />
      <PageHeader title="Verses" />
      <VersesTable />
    </>
  );
}
1;
