import { redirect } from "next/navigation";

/** Il curriculum non c'è più: i vecchi link portano alla home. */
export default async function Cv({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale === "en" ? "en" : "it"}`);
}
