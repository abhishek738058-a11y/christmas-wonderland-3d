import type { Metadata } from "next";
import Link from "next/link";
import RecipientExperience from "@/components/RecipientExperience";
import { getCardByToken, getTemplateById } from "@/lib/db";
import { DEFAULT_TEMPLATES } from "@/lib/templates";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await props.params;
  const card = getCardByToken(token, false);
  if (!card) {
    return {
      title: "Greeting Card Not Found — Christmas Wonderland 3D"
    };
  }
  const title = `Hey ${card.recipientName}, You Have a 3D Christmas Surprise!`;
  const description = `From ${card.senderName}: "${card.message.slice(0, 110)}"`;
  return {
    title,
    description,
    robots: card.isPrivate ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title,
      description
    }
  };
}

export default async function PublicCardPage(props: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await props.params;
  const card = getCardByToken(token, true);

  if (!card) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="glass-panel rounded-3xl p-8 max-w-md space-y-4">
          <h1 className="font-display text-3xl text-[#fff1c2]">Greeting Not Found</h1>
          <p className="text-sm text-slate-300">
            This Christmas greeting link may have been removed or the token is invalid.
          </p>
          <Link href="/" className="gold-btn inline-block px-6 py-3 rounded-full text-xs font-bold">
            Create Your Own Christmas Card
          </Link>
        </div>
      </main>
    );
  }

  const template = getTemplateById(card.templateId) || DEFAULT_TEMPLATES[0];
  return <RecipientExperience card={card} template={template} />;
}
