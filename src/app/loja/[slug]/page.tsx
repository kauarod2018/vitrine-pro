import { notFound } from 'next/navigation';
import { StorefrontExperience } from '@/components/StorefrontExperience';
import { getStoreBySlug } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function StorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await getStoreBySlug(slug);

  if (!store) {
    notFound();
  }

  return <StorefrontExperience store={store} />;
}
