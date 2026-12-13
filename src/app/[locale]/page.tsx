import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/sections/Hero";
import { Work } from "@/components/sections/Work";
import { Services } from "@/components/offer/Services";
import { Method } from "@/components/offer/Method";
import { Faq } from "@/components/offer/Faq";
import { Footer } from "@/components/sections/Footer";
import { SiteNav } from "@/components/nav/SiteNav";
import { profile } from "@/content/profile";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("faq");
  const tm = await getTranslations("meta");
  const items = t.raw("items") as { q: string; a: string }[];
  // chi siamo e le domande frequenti come dati strutturati, per Google e per gli assistenti AI
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ProfessionalService", name: profile.name, description: tm("description"), url: profile.site, address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: "IT" } },
      { "@type": "FAQPage", mainEntity: items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <main id="main">
        <Hero />
        <Services />
        <Method />
        <Work />
        <Faq />
      </main>
      <Footer />
      <SiteNav />
    </>
  );
}
