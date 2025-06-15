import { EmceeFormDrawer } from '@/components/@lib/forms/EmceeFormDrawer';
import { EmceesTable } from '@/components/@lib/tables/EmceesTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useEmcee } from '@/store/useEmcee';

export function Emcees() {
  const setOpenDrawer = useEmcee((e) => e.setOpenDrawer);
  const setDrawerType = useEmcee((e) => e.setDrawerType);
  const setSearchValue = useEmcee((e) => e.setSearchValue);
  const setRowsPerPage = useEmcee((e) => e.setRowsPerPage);
  const rowsPerPage = useEmcee((e) => e.rowsPerPage);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <EmceeFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Emcees"
        onSearch={setSearchValue}
        searchPlaceholder="Search by Alias"
        onRowsPerPageChange={setRowsPerPage}
        rowsPerPage={rowsPerPage}
      />
      <EmceesTable />
    </>
  );
}
