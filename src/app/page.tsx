import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { IntroText } from "@/components/sections/IntroText";
import { Purpose } from "@/components/sections/Purpose";
import { VisionApproach } from "@/components/sections/VisionApproach";
import { JoinMovement } from "@/components/sections/JoinMovement";
import { MoonshotMission } from "@/components/sections/MoonshotMission";
import { FeaturedIn } from "@/components/sections/FeaturedIn";
import { Footer } from "@/components/sections/Footer";
import { getPublishedHome } from "@/lib/home-storage";
import { JsonLd } from "@/components/JsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/site-metadata";

export default async function Home() {
  const content = await getPublishedHome();
  return (
    <main className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: "en",
      }} />
      <Navbar mobileMenuFont="sans" />
      <Hero content={content.hero} />
      <IntroText text={content.intro} />
      <Purpose vision={content.vision} purpose={content.purpose} />
      <VisionApproach content={content.approach} />
      <MoonshotMission content={content.mission} />
      <JoinMovement content={content.movement} />
      <FeaturedIn content={content.trusted} />
      <Footer showGradient />
    </main>
  );
}
