import { redirect } from 'next/navigation';
import { getVerifiedSession as getSession } from '@/lib/auth';
import { ChromeStyleEditor } from '@/components/admin/ChromeStyleEditor';

export default async function Page() {
  const s = await getSession();
  if (s?.role !== 'ADMIN') redirect('/admin');
  return <ChromeStyleEditor />;
}
