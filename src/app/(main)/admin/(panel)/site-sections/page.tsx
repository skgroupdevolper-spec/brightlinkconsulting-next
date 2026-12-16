import { redirect } from 'next/navigation';

// now a tab of another admin page
export default function Page() {
  redirect('/admin/site-pages?tab=sections');
}
