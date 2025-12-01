import { redirect } from 'next/navigation';

export default function HomePage() {
  // Redirect to library page by default
  redirect('/library');
}
