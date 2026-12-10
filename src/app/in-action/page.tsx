import Image from 'next/image';
import { Footer } from '@/components/sections/Footer';
import { Navbar } from '@/components/sections/Navbar';
import { unoptimizedHomeImage } from '@/lib/home-content';
import { getPublishedInAction } from '@/lib/in-action-storage';
import { getPageMetadata } from '@/lib/site-metadata';

export const metadata = getPageMetadata("/in-action");

const galleryLayout = {
  lead: {
    frame: 'col-span-2 aspect-[3/2] sm:aspect-[2/1]',
    sizes: '(min-width: 1280px) 1120px, calc(100vw - 48px)',
  },
  portrait: {
    frame: 'aspect-[4/5]',
    sizes: '(min-width: 1280px) 548px, 50vw',
  },
  landscape: {
    frame: 'col-span-2 aspect-[3/2] sm:col-span-1',
    sizes: '(min-width: 1280px) 548px, (min-width: 640px) 50vw, 100vw',
  },
};

export default async function InActionPage() {
  const { title, lead, hero, paragraphs, photos } = await getPublishedInAction();

  return (
    <>
      <Navbar solid noBorder />
      <main className="pt-24 sm:pt-[120px] md:pt-36 lg:pt-44">
        <section aria-labelledby="in-action-title" className="bg-brand-navy text-white">
          <div className="mx-auto grid max-w-[1440px] items-center gap-9 px-6 py-12 sm:px-10 md:grid-cols-2 md:gap-10 md:px-12 md:py-16 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16 lg:px-16">
            <div className="min-w-0 break-words">
              <h1 id="in-action-title" className="text-6xl font-medium leading-[0.95] tracking-tight text-white md:text-7xl xl:text-8xl">{title}</h1>
              {lead.length > 0 && (
                <div className="mt-6 border-l-2 border-brand-pink pl-4 text-lg leading-snug text-white/90 sm:text-xl lg:text-2xl">
                  {lead.map((line, index) => <p key={index}>{line}</p>)}
                </div>
              )}
            </div>
            <div className="relative aspect-[3/2] min-w-0 overflow-hidden bg-white/10">
              <Image src={hero.src} alt={hero.alt} fill preload unoptimized={unoptimizedHomeImage(hero.src)}
                sizes="(min-width: 1440px) 780px, (min-width: 1024px) 58vw, (min-width: 768px) 45vw, calc(100vw - 48px)"
                className="object-cover object-[center_10%]" />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-10 md:py-20">
          <div className="mx-auto max-w-3xl space-y-5 break-words text-base leading-relaxed text-foreground/80 sm:text-lg">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className={index === 0 ? 'text-xl leading-snug text-brand-navy sm:text-2xl' : undefined}>{paragraph}</p>
            ))}
          </div>

          {photos.length > 0 && (
            <ul aria-label="In Action photo gallery" className="mt-12 grid grid-cols-2 items-start gap-3 sm:gap-5 md:mt-16">
              {photos.map(photo => (
                <li key={photo.id} className={'relative min-w-0 overflow-hidden bg-brand-soft-blue ' + galleryLayout[photo.layout].frame}>
                  <Image src={photo.src} alt={photo.alt} fill unoptimized={unoptimizedHomeImage(photo.src)}
                    sizes={galleryLayout[photo.layout].sizes} className="object-cover" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
