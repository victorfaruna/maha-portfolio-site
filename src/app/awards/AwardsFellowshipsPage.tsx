import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/sections/Navbar";
import { Footer } from "@/components/sections/Footer";

import { unoptimizedHomeImage } from "@/lib/home-content";
import type { AwardsContent, FeaturedRecognition, Recognition } from "./content";

function SourceLink({
  href,
  children,
  inverse = false,
  stretched = false,
}: {
  href: string;
  children: ReactNode;
  inverse?: boolean;
  stretched?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 ${inverse ? "text-white decoration-white/50 hover:decoration-white" : "text-brand-navy decoration-brand-navy/40 hover:decoration-brand-navy"} ${stretched ? "after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-brand-pink" : ""}`}
    >
      {children}
      <ArrowUpRight size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function FeaturedProgramme({ item, award = false }: { item: FeaturedRecognition; award?: boolean }) {
  const containsImage = item.image.fit === "contain";
  const frame = `relative block aspect-[3/2] w-full overflow-hidden ${containsImage ? "bg-white" : "bg-brand-navy"}`;
  const artwork = (
    <Image
      src={item.image.src}
      alt={item.image.alt}
      unoptimized={unoptimizedHomeImage(item.image.src)}
      fill
      sizes={award
        ? "(min-width: 1440px) 704px, (min-width: 1024px) 50vw, (min-width: 640px) calc(100vw - 80px), calc(100vw - 48px)"
        : "(min-width: 1440px) 624px, (min-width: 768px) 44vw, (min-width: 640px) calc(100vw - 80px), calc(100vw - 48px)"}
      className={containsImage ? "object-contain" : "object-cover"}
      style={{ objectPosition: `50% ${item.image.focus}%` }}
    />
  );
  return (
    <article
      id={award ? item.id : undefined}
      className={award
        ? "grid min-w-0 scroll-mt-32 items-center border border-brand-navy/15 bg-white lg:scroll-mt-52 lg:grid-cols-[1.1fr_0.9fr]"
        : "flex h-full min-w-0 flex-col border border-brand-navy/15 bg-brand-soft-blue/40"}
      data-featured-award={award ? "" : undefined}
      data-featured-programme={award ? undefined : ""}
    >
      {item.href ? (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${item.title}: ${item.linkLabel} (opens in a new tab)`}
          className={`${frame} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy`}
        >
          {artwork}
        </a>
      ) : <div className={frame}>{artwork}</div>}
      <div className={award ? "min-w-0 p-6 sm:p-8 lg:p-10" : "flex flex-1 flex-col p-6 sm:p-8"}>
        <p className="mb-3 text-xs font-semibold leading-relaxed tracking-wide text-brand-navy/70">
          {item.role}{item.period && <> · {item.period}</>}{item.initiative && <> · {item.initiative}</>}
        </p>
        <h3 className="font-sans text-2xl font-semibold leading-snug tracking-tight text-brand-navy sm:text-[1.75rem]">
          {item.title}
        </h3>
        <p className="mt-4 whitespace-pre-line text-base leading-7 text-foreground/85">{item.description}</p>
        {item.href && <div className="mt-auto pt-6"><SourceLink href={item.href}>{item.linkLabel}</SourceLink></div>}
      </div>
    </article>
  );
}

function Programme({ item }: { item: Recognition }) {
  return (
    <article className="min-w-0 border-t border-brand-navy/20 py-7 sm:py-8">
      <p className="mb-3 text-xs font-semibold leading-relaxed tracking-wide text-brand-navy/70">
        {item.role}
        {item.period && <> · {item.period}</>}
        {item.initiative && <> · {item.initiative}</>}
      </p>
      <h3 className="font-sans text-xl font-semibold leading-snug tracking-tight text-brand-navy sm:text-2xl">
        {item.title}
      </h3>
      <p className="mt-4 max-w-2xl whitespace-pre-line text-base leading-7 text-foreground/85">
        {item.description}
      </p>
      {item.href && item.linkLabel && (
        <div className="mt-4">
          <SourceLink href={item.href}>{item.linkLabel}</SourceLink>
        </div>
      )}
    </article>
  );
}

export default function AwardsFellowshipsPage({ content }: { content: AwardsContent }) {
  const { hero, recognition, fellowships } = content;
  const { lead } = recognition;
  return (
    <main className="min-h-screen bg-white font-sans text-foreground">
      <Navbar solid mobileMenuFont="sans" />

      <section aria-labelledby="awards-heading" className="px-6 pb-16 pt-36 sm:px-10 sm:pt-44 lg:px-16 lg:pb-24 lg:pt-56">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div className="min-w-0 py-4 lg:py-10">
            <p className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-brand-navy/65">
              {hero.eyebrow}
            </p>
            <h1 id="awards-heading" className="whitespace-pre-line font-sans text-5xl font-semibold leading-[1.04] tracking-[-0.045em] text-brand-navy sm:text-6xl xl:text-7xl">
              {hero.title}
            </h1>
            <p className="mt-7 max-w-xl whitespace-pre-line text-lg leading-8 text-foreground/85 sm:text-xl sm:leading-9">
              {hero.description}
            </p>
            <nav aria-label="On this page" className="mt-9 flex flex-col items-start gap-x-7 gap-y-2 border-t border-brand-navy/20 pt-5 sm:flex-row sm:flex-wrap">
              <a href="#recognition" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-navy underline decoration-brand-navy/35 underline-offset-4 hover:decoration-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4">
                {hero.recognitionLink}
              </a>
              <a href="#fellowships" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-navy underline decoration-brand-navy/35 underline-offset-4 hover:decoration-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4">
                {hero.fellowshipsLink}
              </a>
            </nav>
          </div>
          <figure className="min-w-0">
            <div className="relative aspect-[4/5] overflow-hidden bg-brand-soft-blue lg:aspect-[5/6]">
              <Image
                src={hero.portrait}
                alt={hero.portraitAlt}
                unoptimized={unoptimizedHomeImage(hero.portrait)}
                fill
                preload
                sizes="(min-width: 1440px) 530px, (min-width: 1024px) 43vw, (min-width: 640px) calc(100vw - 80px), calc(100vw - 48px)"
                className="object-cover"
                style={{ objectPosition: `50% ${hero.portraitFocus}%` }}
              />
            </div>
            {hero.caption && <figcaption className="mt-3 text-xs leading-relaxed text-brand-navy/65">{hero.caption}</figcaption>}
          </figure>
        </div>
      </section>

      <section id="recognition" aria-labelledby="recognition-heading" className="scroll-mt-32 bg-brand-soft-blue px-6 py-16 sm:px-10 lg:scroll-mt-52 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <h2 id="recognition-heading" className="mb-9 font-sans text-3xl font-semibold tracking-tight text-brand-navy sm:text-4xl">
            {recognition.heading}
          </h2>

          <article data-award-card className="relative isolate grid items-center gap-9 bg-brand-navy p-6 text-white sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:p-14">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase leading-6 tracking-[0.14em] text-brand-pink">
                {lead.eyebrow}
              </p>
              <h3 className="mt-5 max-w-lg font-sans text-3xl font-semibold leading-tight tracking-tight text-white sm:whitespace-pre-line sm:text-4xl lg:text-[2.75rem]">
                {lead.title}
              </h3>
              <p className="mt-6 max-w-xl whitespace-pre-line text-lg leading-8 text-white/90">
                {lead.description}
              </p>
              {lead.context && <p className="mt-4 max-w-xl whitespace-pre-line text-base leading-7 text-white/75">{lead.context}</p>}
              {(lead.ceremony || lead.location) && (
                <dl className="mt-7 grid gap-x-7 gap-y-5 border-t border-white/20 pt-6 sm:grid-cols-2">
                  {lead.ceremony && <div><dt className="text-xs text-white/65">{lead.ceremonyLabel}</dt><dd className="mt-1 text-sm font-semibold">{lead.ceremony}</dd></div>}
                  {lead.location && <div><dt className="text-xs text-white/65">{lead.locationLabel}</dt><dd className="mt-1 text-sm font-semibold leading-6">{lead.location}</dd></div>}
                </dl>
              )}
              {lead.href && (
                <div className="mt-6">
                  <SourceLink href={lead.href} inverse stretched>{lead.linkLabel}</SourceLink>
                </div>
              )}
            </div>
            <figure className="mx-auto w-full max-w-md lg:max-w-none">
              <Image
                src={lead.image}
                alt={lead.imageAlt}
                unoptimized={unoptimizedHomeImage(lead.image)}
                width={1080}
                height={1080}
                sizes="(min-width: 1440px) 460px, (min-width: 1024px) 38vw, (min-width: 640px) 448px, calc(100vw - 96px)"
                className="h-auto w-full"
              />
              {lead.caption && <figcaption className="mt-3 text-xs leading-relaxed text-white/65">{lead.caption}</figcaption>}
            </figure>
          </article>

          {recognition.featured.length > 0 && (
            <div className="mt-6 grid gap-6">
              {recognition.featured.map(item => <FeaturedProgramme key={item.id} item={item} award />)}
            </div>
          )}

          {recognition.items.length > 0 && (
            <div className="mt-6 grid gap-x-12 md:grid-cols-2 lg:gap-x-20">
              {recognition.items.map(item => <Programme key={item.id} item={item} />)}
            </div>
          )}
        </div>
      </section>

      <section id="fellowships" aria-labelledby="fellowships-heading" className="scroll-mt-32 px-6 py-16 sm:px-10 lg:scroll-mt-52 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <header className="grid gap-5 border-b border-brand-navy/20 pb-9 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <h2 id="fellowships-heading" className="max-w-xl font-sans text-3xl font-semibold leading-tight tracking-tight text-brand-navy sm:whitespace-pre-line sm:text-4xl">
              {fellowships.heading}
            </h2>
            <p className="max-w-xl self-end whitespace-pre-line text-base leading-7 text-foreground/85 sm:text-lg sm:leading-8">
              {fellowships.description}
            </p>
          </header>

          {fellowships.featured.length > 0 && (
            <div className="mt-10 grid items-stretch gap-8 md:grid-cols-2 lg:gap-10">
              {fellowships.featured.map(item => <FeaturedProgramme key={item.id} item={item} />)}
            </div>
          )}

          {fellowships.items.length > 0 && (
            <div className="mt-10 grid gap-x-12 md:grid-cols-2 lg:mt-14 lg:gap-x-20">
              {fellowships.items.map(item => <Programme key={item.id} item={item} />)}
            </div>
          )}
        </div>
      </section>

      <Footer showGradient />
    </main>
  );
}
