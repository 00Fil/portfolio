import { redirect } from "next/navigation";

/** /servizi non ha una pagina sua: porta alla sezione dei servizi in home. */
export default async function Servizi({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale === "en" ? "en" : "it"}#approach`);
}
