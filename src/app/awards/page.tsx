import { getPageMetadata } from "@/lib/site-metadata";
import { getPublishedAwards } from "@/lib/awards-storage";
import AwardsFellowshipsPage from "./AwardsFellowshipsPage";

export const metadata = getPageMetadata("/awards");

export default async function Page() {
  return <AwardsFellowshipsPage content={await getPublishedAwards()} />;
}
