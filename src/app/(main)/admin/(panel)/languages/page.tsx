import { getVerifiedSession as getSession } from '@/lib/auth';
import { LanguagesHub } from '@/components/admin/AdminHubs';

export default async function Page() {
  const s = await getSession();
  return <LanguagesHub isAdmin={s?.role === 'ADMIN'} />;
}
