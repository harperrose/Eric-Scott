import { Portfolio } from "@/components/portfolio";
import { getHomePortfolio } from "@/lib/projects";

export default async function HomePage() {
  const portfolio = await getHomePortfolio();
  return <Portfolio {...portfolio} />;
}
