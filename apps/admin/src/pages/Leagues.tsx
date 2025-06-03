import { LeagueFormDrawer } from '@/components/@lib/forms/LeagueFormDrawer';
import { LeaguesTable } from '@/components/@lib/tables/LeaguesTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useLeague } from '@/store/useLeague';

export function Leagues() {
  const setOpenDrawer = useLeague((e) => e.setOpenDrawer);
  const setDrawerType = useLeague((e) => e.setDrawerType);
  const setSearchValue = useLeague((e) => e.setSearchValue);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <LeagueFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Leagues"
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
      />
      <LeaguesTable />
    </>
  );
}
