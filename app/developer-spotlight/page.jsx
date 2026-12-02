import DevCard from '@/components/DevCard/DevCard';
import PageHeader from '@/components/PageHeader/PageHeader';
import { developers } from '@/lib/data';

export const metadata = {
  title: 'Developer Spotlight',
  description: 'Meet the indie developers behind the games featured on Miu Plays.',
  alternates: { canonical: '/developer-spotlight' },
};

export default function DeveloperSpotlightPage() {
  return (
    <div className="page">
      <div className="container">
        <PageHeader eyebrow="The makers" title="Developer Spotlight">
          The people behind the games. These are the developers I&apos;ve covered and want others to know about.
        </PageHeader>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {developers.map((dev) => (
            <DevCard key={dev.slug} developer={dev} />
          ))}
        </div>
      </div>
    </div>
  );
}
