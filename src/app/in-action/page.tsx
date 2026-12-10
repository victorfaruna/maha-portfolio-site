import Image from 'next/image';
import { ArrowDown } from 'lucide-react';
import { Footer } from '@/components/sections/Footer';
import { Navbar } from '@/components/sections/Navbar';
import { unoptimizedHomeImage } from '@/lib/home-content';
import { getPublishedInAction } from '@/lib/in-action-storage';
import { getPageMetadata } from '@/lib/site-metadata';
import motionStyles from '../ai-solutions/ai-solutions.module.css';
import styles from './in-action.module.css';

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
      <main className="bg-white pt-24 font-sans text-brand-navy sm:pt-[120px] md:pt-36 lg:pt-44">
        <section aria-labelledby="in-action-title" className={styles.hero + ' border-b border-brand-navy/10'}>
          <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-6 py-12 sm:px-10 md:grid-cols-[0.85fr_1.15fr] md:gap-10 md:px-12 md:py-16 lg:gap-16 lg:px-16 lg:py-20">
            <div className={motionStyles.heroCopy + ' min-w-0 break-words'}>
              <div aria-hidden="true" className={styles.titleRule} />
              <h1 id="in-action-title" className="font-sans text-[clamp(3rem,6vw,5.5rem)] font-medium leading-[1.04] tracking-[-0.045em] text-brand-navy">{title}</h1>
              {lead.length > 0 && (
                <div className="mt-6 max-w-md text-xl leading-snug text-brand-navy/85 lg:text-2xl">
                  {lead.map((line, index) => <p key={index}>{line}</p>)}
                </div>
              )}
              {photos.length > 0 && (
                <a href="#in-action-gallery" className="mt-8 inline-flex min-h-12 items-center gap-3 border border-brand-navy/20 bg-white px-4 py-3 text-sm font-semibold text-brand-navy transition-colors hover:border-brand-navy hover:bg-brand-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy">
                  View the gallery <ArrowDown aria-hidden="true" className="size-4" strokeWidth={1.75} />
                </a>
              )}
            </div>
            <figure className={motionStyles.heroVisual + ' ' + styles.photoFrame}>
              <div className="relative aspect-[3/2] overflow-hidden bg-brand-soft-blue">
                <Image src={hero.src} alt={hero.alt} fill preload unoptimized={unoptimizedHomeImage(hero.src)}
                  sizes="(min-width: 1440px) 690px, (min-width: 768px) 52vw, calc(100vw - 68px)"
                  className="object-cover object-[center_10%]" />
              </div>
            </figure>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-10 md:py-20">
          <div className="mx-auto max-w-3xl space-y-5 break-words border-l border-brand-navy/20 pl-5 text-base leading-relaxed text-foreground/80 sm:pl-8 sm:text-lg">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className={index === 0 ? 'text-xl leading-snug text-brand-navy sm:text-2xl' : undefined}>{paragraph}</p>
            ))}
          </div>

          {photos.length > 0 && (
            <ul id="in-action-gallery" tabIndex={-1} aria-label="In Action photo gallery" className="mt-12 grid scroll-mt-28 grid-cols-2 items-start gap-3 border-t border-brand-navy/15 pt-6 outline-none sm:scroll-mt-36 sm:gap-5 md:mt-16 md:scroll-mt-40 lg:scroll-mt-48">
              {photos.map(photo => (
                <li key={photo.id} className={'relative min-w-0 overflow-hidden border border-brand-navy/15 bg-brand-soft-blue ' + galleryLayout[photo.layout].frame}>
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
