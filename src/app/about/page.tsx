import { getPublishedAbout } from '@/lib/about-storage';
import { AboutExperience } from './AboutExperience';

export default async function AboutPage() {
  return <AboutExperience content={await getPublishedAbout()} />;
}
