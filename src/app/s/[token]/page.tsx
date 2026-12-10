import type { Metadata } from "next";
import { PublicSharedResearchView } from "@/features/research/components/PublicSharedResearchView";

const SERVER_API_BASE =
  process.env.ELI_INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_ELI_API_URL ||
  "http://127.0.0.1:8001/api/v1";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  let title = "Shared Ethiopian Legal Research | Seber AI";
  const description =
    "Read-only verified Ethiopian legal research snapshot with official statutory citations on Seber AI.";

  try {
    const res = await fetch(
      `${SERVER_API_BASE}/research/public/shares/${encodeURIComponent(token)}?count_view=false`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.title) {
        title = `${data.title} | Seber AI`;
      }
    }
  } catch {
    // Keep clean default metadata
  }

  return {
    title: { absolute: title },
    description,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function SharedResearchPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <PublicSharedResearchView token={token} />;
}
