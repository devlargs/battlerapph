import { LocationFormDrawer } from '@/components/@lib/forms/LocationFormDrawer';
import { LocationsTable } from '@/components/@lib/tables/LocationsTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useLocation } from '@/store/useLocation';

export function Locations() {
  const setOpenDrawer = useLocation((e) => e.setOpenDrawer);
  const setDrawerType = useLocation((e) => e.setDrawerType);
  const setSearchValue = useLocation((e) => e.setSearchValue);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <LocationFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Locations"
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
      />
      <LocationsTable />
    </>
  );
}
