import Link from 'next/link';
import PageHeader from '@/components/PageHeader/PageHeader';
import { developers } from '@/lib/data';

export function generateStaticParams() {
  return developers.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const dev = developers.find((d) => d.slug === slug);
  return {
    title: dev ? dev.name : 'Developer',
    description: dev ? `${dev.name} – indie developer spotlight on Miu Plays.` : undefined,
    alternates: { canonical: `/developer-spotlight/${slug}` },
  };
}

export default async function DeveloperPage({ params }) {
  const { slug } = await params;
  const dev = developers.find((d) => d.slug === slug);

  if (!dev) {
    return (
      <div className="page">
        <div className="container">
          <PageHeader eyebrow="Not found" title="No spotlight here">
            This spotlight doesn&apos;t exist.
          </PageHeader>
          <Link href="/developer-spotlight" className="btn-ghost">← Back to spotlights</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 820 }}>
        <PageHeader eyebrow="Developer spotlight" title={dev.name}>
          {dev.intro}
        </PageHeader>

        <section className="panel" style={{ marginBottom: 20 }}>
          <span className="eyebrow">The game</span>
          <h3 style={{ fontSize: '1.3rem', marginBottom: 6 }}>{dev.featuredGame}</h3>
          <p style={{ color: 'var(--muted)' }}>{dev.gameInfo}</p>
        </section>

        <section className="panel" style={{ marginBottom: 28 }}>
          <span className="eyebrow">My thoughts</span>
          <p style={{ fontSize: '1.1rem' }}>&ldquo;{dev.thoughts}&rdquo;</p>
        </section>

        <div className="btn-row" style={{ marginBottom: 40 }}>
          {dev.gamePageUrl && (
            <a href={dev.gamePageUrl} target="_blank" rel="noopener noreferrer" className="btn">↗ Game page</a>
          )}
          {dev.twitter && (
            <a href={dev.twitter} target="_blank" rel="noopener noreferrer" className="btn-ghost">↗ Socials</a>
          )}
          <Link href="/developer-spotlight" className="btn-ghost">← All developers</Link>
        </div>
      </div>
    </div>
  );
}
