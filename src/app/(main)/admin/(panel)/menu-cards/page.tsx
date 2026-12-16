import { redirect } from 'next/navigation';

// now a tab of Admin → Header
export default function Page() {
  redirect('/admin/site-header?tab=cards');
}
