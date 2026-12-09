'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Navbar } from '@/components/sections/Navbar';
import { Footer } from '@/components/sections/Footer';
import { PageParagraphs } from '@/components/sections/PageCopy';
import type { AboutContent, AboutPhoto } from '@/lib/about-content';
import { unoptimizedHomeImage } from '@/lib/home-content';

function AboutImage({ photo, sizes, preload, zoom }: { photo: AboutPhoto; sizes: string; preload?: boolean; zoom?: boolean }) {
  return (
    <Image
      src={photo.src} alt={photo.alt} fill sizes={sizes} preload={preload}
      unoptimized={unoptimizedHomeImage(photo.src)}
      className={zoom ? 'object-cover transition-transform duration-500 hover:scale-105' : 'object-cover'}
      style={{ objectPosition: `center ${photo.focus}%` }}
    />
  );
}

function Timeline({ milestones }: { milestones: AboutContent['journey']['milestones'] }) {
  if (!milestones.length) return null;
  return (
    <div className="relative mt-16 mx-auto max-w-5xl">
      <div aria-hidden="true" className="absolute bottom-2 left-[120px] top-2 hidden w-px bg-border sm:block" />
      <div className="space-y-12">
        {milestones.map(item => (
          <motion.article key={item.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.55 }} className="relative flex flex-col gap-3 sm:flex-row sm:gap-0">
            <div className="sm:flex sm:w-[120px] sm:shrink-0 sm:justify-end sm:pr-8 sm:pt-[3px]">
              <span className="block text-[11px] font-bold uppercase leading-tight tracking-widest text-brand-pink sm:text-right">{item.period}</span>
            </div>
            <div aria-hidden="true" className="absolute left-[116px] top-[5px] hidden h-[9px] w-[9px] rounded-full border-2 border-background bg-brand-navy shadow-sm sm:block" />
            <div className="min-w-0 flex-1 sm:pl-10">
              <h3 className="mb-3 font-sans text-xl font-semibold leading-snug text-brand-navy md:text-2xl">{item.title}</h3>
              <div className="max-w-3xl space-y-3 text-[15.5px] leading-relaxed text-foreground/75"><PageParagraphs text={item.body} /></div>
              {item.photos.length > 0 && (
                <div className="mt-4 grid max-w-2xl grid-cols-2 gap-3">
                  {item.photos.map(photo => (
                    <div key={photo.id} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border/40 shadow-sm">
                      <AboutImage photo={photo} sizes="(min-width: 1024px) 330px, 50vw" zoom />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}

export function AboutExperience({ content }: { content: AboutContent }) {
  const { hero, bio, journey, academia } = content;
  return (
    <main className="min-h-screen overflow-hidden bg-background font-sans text-foreground">
      <Navbar mobileMenuFont="sans" />
      <section className="relative h-[60vh] min-h-[420px] w-full overflow-hidden md:h-[75vh]">
        <AboutImage photo={hero} sizes="100vw" preload />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 md:px-12">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-[16.5px] leading-relaxed text-foreground/80 md:text-[20px]">
          <PageParagraphs text={bio.body} className="mb-4" />
          <div className="mx-auto my-8 max-w-3xl overflow-hidden rounded-2xl border border-border/40 shadow-lg">
            {/* Keep the natural aspect ratio when the books photograph is replaced. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={bio.books.src} alt={bio.books.alt} loading="lazy" decoding="async" className="h-auto w-full" />
          </div>
          <h3 className="mb-4 mt-12 font-sans text-2xl text-brand-navy">{bio.storyHeading}</h3>
          <PageParagraphs text={bio.story} className="mb-4" />
          <div className="mb-12 mt-8 rounded-xl border border-brand-navy/10 bg-brand-navy/5 p-6">
            <PageParagraphs text={bio.recognition} className="mb-4" />
            {bio.quote && <blockquote className="mt-6 text-center font-sans text-lg italic text-brand-navy">&quot;{bio.quote}&quot;</blockquote>}
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl border-t border-border px-6 py-16 md:px-12">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12">
          <h2 className="mb-6 font-sans text-3xl text-brand-navy md:text-4xl lg:text-5xl">{journey.heading}</h2>
          <h3 className="mb-4 font-sans text-xl text-brand-pink md:text-2xl">{journey.subtitle}</h3>
          <div className="space-y-4 text-lg leading-relaxed text-foreground/80">
            <PageParagraphs text={journey.intro} />
            {journey.emphasis && <p className="font-semibold text-brand-navy">{journey.emphasis}</p>}
            {journey.introductoryPhotos.length > 0 && (
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {journey.introductoryPhotos.map(photo => (
                  <div key={photo.id} className="relative h-[320px] overflow-hidden rounded-2xl border border-border/40 shadow-lg">
                    <AboutImage photo={photo} sizes="(min-width: 640px) 50vw, 100vw" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
        <Timeline milestones={journey.milestones} />
        {journey.gallery.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {journey.gallery.map(photo => (
              <div key={photo.id} className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/40 shadow-lg">
                <AboutImage photo={photo} sizes="(min-width: 640px) 33vw, 100vw" zoom />
              </div>
            ))}
          </motion.div>
        )}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="mx-auto mb-16 mt-20 max-w-4xl">
          <h3 className="mb-5 font-sans text-2xl text-brand-navy md:text-3xl">{journey.outlookHeading}</h3>
          <div className="mb-8 space-y-4 text-[15.5px] leading-relaxed text-foreground/75 md:text-[18px]"><PageParagraphs text={journey.outlook} /></div>
          {journey.quote && (
            <blockquote className="border-l-4 border-brand-pink py-3 pl-5 sm:pl-8">
              <p className="font-sans text-lg font-medium italic leading-relaxed text-foreground/85 md:text-xl">&ldquo;{journey.quote}&rdquo;</p>
            </blockquote>
          )}
        </motion.div>
      </section>

      <section className="mx-auto mb-16 max-w-7xl rounded-3xl border-t border-border bg-brand-navy/5 px-6 py-16 md:px-12">
        <div className="mb-12 grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="font-sans text-3xl text-brand-navy md:text-4xl lg:text-5xl">{academia.heading}</motion.h2>
          <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }} className="relative aspect-video overflow-hidden rounded-2xl border border-border/40 shadow-lg">
            <AboutImage photo={academia.photo} sizes="(min-width: 768px) 50vw, 100vw" />
          </motion.div>
        </div>
        {academia.entries.map((item, index) => (
          <motion.div key={item.id} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.45, delay: Math.min(index, 8) * 0.055 }} className="flex flex-col gap-2 border-b border-border/60 py-6 last:border-0 md:flex-row md:items-baseline md:gap-8">
            <span className="shrink-0 text-[12px] font-bold uppercase tracking-widest text-brand-pink md:w-36">{item.year}</span>
            <div>
              <p className="mb-2 font-sans text-xl font-semibold leading-tight text-brand-navy">{item.institution}</p>
              <p className="max-w-4xl whitespace-pre-line text-[15.5px] leading-relaxed text-foreground/75">{item.degree}</p>
            </div>
          </motion.div>
        ))}
      </section>
      <Footer />
    </main>
  );
}
