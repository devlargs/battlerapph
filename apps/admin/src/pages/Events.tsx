import { EventFormDrawer } from '@/components/@lib/forms/EventFormDrawer';
import { EventsTable } from '@/components/@lib/tables/EventsTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useEvent } from '@/store/useEvent';

export function Events() {
  const setOpenDrawer = useEvent((e) => e.setOpenDrawer);
  const setDrawerType = useEvent((e) => e.setDrawerType);
  const setSearchValue = useEvent((e) => e.setSearchValue);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <EventFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Events"
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
      />
      <EventsTable />
    </>
  );
}
