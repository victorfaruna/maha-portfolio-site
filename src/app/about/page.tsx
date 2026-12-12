import { JsonLd } from '@/components/JsonLd';
import { getPublishedAbout } from '@/lib/about-storage';
import { publicPages, SITE_NAME, SITE_URL } from '@/lib/site-metadata';
import { AboutExperience } from './AboutExperience';

export default async function AboutPage() {
  const content = await getPublishedAbout();

  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        url: `${SITE_URL}/about`,
        name: publicPages['/about'].title,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: {
          '@type': 'Person',
          '@id': `${SITE_URL}/about#maha-jouini`,
          name: SITE_NAME,
          url: `${SITE_URL}/about`,
          description: publicPages['/about'].description,
          image: new URL(content.hero.src, SITE_URL).href,
          sameAs: [
            'https://www.linkedin.com/in/maha-jouini/',
            'https://www.globalcenter.ai/about/maha-jouini',
            'https://hikmaai.org/founder/',
            'https://www.chifaa.org/founder/',
          ],
        },
      }} />
      <AboutExperience content={content} />
    </>
  );
}
