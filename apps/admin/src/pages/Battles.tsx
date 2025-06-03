import { BattleFormDrawer } from '@/components/@lib/forms/BattleFormDrawer';
import { BattlesTable } from '@/components/@lib/tables/BattlesTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useBattle } from '@/store/useBattle';

export function Battles() {
  const setOpenDrawer = useBattle((e) => e.setOpenDrawer);
  const setDrawerType = useBattle((e) => e.setDrawerType);
  const setSearchValue = useBattle((e) => e.setSearchValue);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <BattleFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Battles"
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
      />
      <BattlesTable />
    </>
  );
}
