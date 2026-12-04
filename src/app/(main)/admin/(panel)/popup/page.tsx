import { redirect } from 'next/navigation';
import { getVerifiedSession as getSession } from '@/lib/auth';
import { PopupEditor } from '@/components/admin/PopupEditor';

export default async function Page() {
  const s = await getSession();
  if (s?.role !== 'ADMIN') redirect('/admin');
  return <PopupEditor />;
}
