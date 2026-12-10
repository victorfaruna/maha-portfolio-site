import { Navbar } from "@/components/sections/Navbar";
import { Footer } from "@/components/sections/Footer";
import { FragmentRedirect } from "@/components/FragmentRedirect";
import { getPublishedAiSolutions } from "@/lib/ai-solutions-storage";
import { AiSolutionsExperience } from "./AiSolutionsExperience";

export default async function AiSolutionsPage() {
  const content = await getPublishedAiSolutions();
  return (
    <>
      <FragmentRedirect fragment="#in-action" href="/in-action" />
      <Navbar solid noBorder mobileMenuFont="sans" />
      <AiSolutionsExperience content={content} />
      <Footer />
    </>
  );
}
