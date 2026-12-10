import { redirect } from 'next/navigation';
import { getVerifiedSession as getSession } from '@/lib/auth';
import { MenuTagsEditor } from '@/components/admin/MenuTagsEditor';

export default async function Page() {
  const s = await getSession();
  if (s?.role !== 'ADMIN') redirect('/admin');
  return <MenuTagsEditor />;
}
