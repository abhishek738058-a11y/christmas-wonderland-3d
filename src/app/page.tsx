import HomeClient from "@/components/HomeClient";
import { getPricing, listTemplates } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const templates = listTemplates(false);
  const pricing = getPricing();
  return <HomeClient templates={templates} pricing={pricing} />;
}
