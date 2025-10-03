import { UpdateSiteSettingModal } from '@/components/@lib/modals/UpdateSiteSettingModal';
import { ViewSiteSettingModal } from '@/components/@lib/modals/ViewSiteSettingModal';
import { SiteSettingsTable } from '@/components/@lib/tables/SiteSettingsTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';

export function SiteSettings() {
  return (
    <>
      <PageHeader title="Site Settings" />
      <SiteSettingsTable />
      <ViewSiteSettingModal />
      <UpdateSiteSettingModal />
    </>
  );
}
