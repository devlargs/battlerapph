import { PageHeader } from '@/components/PageHeader';
import { SiteSettingsTable } from './components/SiteSettingsTable';
import { UpdateSiteSettingModal } from './components/UpdateSiteSettingModal';
import { ViewSiteSettingModal } from './components/ViewSiteSettingModal';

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
