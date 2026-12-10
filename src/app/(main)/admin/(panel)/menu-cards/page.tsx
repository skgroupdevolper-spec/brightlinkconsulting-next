import { redirect } from 'next/navigation';
import { getVerifiedSession as getSession } from '@/lib/auth';
import { MenuCardsEditor } from '@/components/admin/MenuCardsEditor';

export default async function Page() {
  const s = await getSession();
  if (s?.role !== 'ADMIN') redirect('/admin');
  return <MenuCardsEditor />;
}
