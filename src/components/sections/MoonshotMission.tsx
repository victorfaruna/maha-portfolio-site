import type { HomeContent } from "@/lib/home-content";

export function MoonshotMission({ content }: { content: HomeContent['mission'] }) {
  return (
    <section className="relative w-full py-24 md:py-24 bg-black flex items-center justify-center overflow-hidden">
      {/* Background moonshot video */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <video
          src={content.video}
          autoPlay
          loop
          muted
          playsInline
          className="object-cover w-full h-full opacity-80"
        />
        {/* Subtle overlay to ensure text is readable */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Text overlay */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        <h2 className="font-script text-white text-2xl md:text-4xl leading-tight max-w-4xl mx-auto drop-shadow-md md:whitespace-pre-line">
          {content.quote}
        </h2>
      </div>
    </section>
  );
}
