import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import { WhatsAppInlineButton } from "@/components/ui/WhatsAppButton";
import { absoluteUrl, business, ogBase } from "@/lib/seo";

const DESCRIPTION =
  "Erdemli, Mersin'deki Kidora'ya randevu alın veya size uygun bir zaman talep edin. Ailenize uygun bir saat bulmanıza yardımcı oluyoruz.";

export const metadata: Metadata = {
  title: "Randevu al",
  description: DESCRIPTION,
  alternates: { canonical: "/schedule" },
  openGraph: {
    ...ogBase,
    title: "Randevu al · Kidora",
    description: DESCRIPTION,
    url: absoluteUrl("/schedule"),
  },
};

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ etkinlik?: string | string[] }>;
}) {
  const { etkinlik } = await searchParams;
  // Set by "Formla başvur" on /etkinlikler.
  const event = typeof etkinlik === "string" ? etkinlik.slice(0, 120) : undefined;

  return (
    <div className="bg-cream pb-24 pt-28 sm:pt-36">
      <div className="mx-auto max-w-2xl px-5">
        <div>
          <span className="font-display text-sm font-bold uppercase tracking-widest text-coral">
            Tanışalım
          </span>
          <h1 className="mt-2 font-display text-4xl font-semibold text-ink sm:text-5xl">
            {event ? "Etkinlik başvurusu" : "Randevunuzu oluşturun"}
          </h1>
          <p className="mt-3 text-lg text-muted">
            {event
              ? "Bilgilerinizi bırakın, yerinizi teyit etmek için sizi arayalım."
              : "Bilgilerinizi ve tercih ettiğiniz zamanı bırakın — ziyaret saatinizi onaylamak için sizinle iletişime geçelim."}
          </p>
        </div>

        <div className="mt-12">
          <div className="rounded-blob bg-sand p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold text-ink">
              {event ? "Başvuru formu" : "Randevu talebi"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Formu doldurun, en kısa sürede size dönüş yapalım.
            </p>
            <div className="mt-6">
              <LeadForm event={event} />
            </div>
          </div>

          {/* Faster channels for parents who'd rather not fill in a form. */}
          <div className="mt-8 text-center">
            <p className="font-semibold text-ink">
              Formla uğraşmak istemiyor musunuz?
            </p>
            <div className="mt-4 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <WhatsAppInlineButton className="text-teal ring-2 ring-inset ring-teal/30 hover:bg-teal-soft" />
              {business.phone && (
                <a
                  href={`tel:${business.phoneE164}`}
                  className="inline-flex items-center justify-center rounded-full px-8 py-4 font-bold text-teal ring-2 ring-inset ring-teal/30 transition-colors hover:bg-teal-soft"
                >
                  {business.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
