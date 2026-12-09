import { Navbar } from "@/components/sections/Navbar";
import { Footer } from "@/components/sections/Footer";
import { getPublishedAiSolutions } from "@/lib/ai-solutions-storage";
import { AiSolutionsExperience } from "./AiSolutionsExperience";

export default async function AiSolutionsPage() {
  const content = await getPublishedAiSolutions();
  return (
    <>
      <Navbar solid noBorder mobileMenuFont="sans" />
      <AiSolutionsExperience content={content} />
      <Footer />
    </>
  );
}
