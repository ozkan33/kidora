import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, business, ogBase } from "@/lib/seo";
import {
  captionParts,
  formBookingUrl,
  getRecentPosts,
  isBookable,
  isRecent,
  postDate,
  postImage,
  whatsappBookingUrl,
  type IgPost,
} from "@/lib/instagram";
import { InstagramGlyph } from "@/components/ui/InstagramGlyph";

// Re-render every 15 min so booking buttons disappear once an event passes.
export const revalidate = 900;

const DESCRIPTION =
  "Erdemli, Mersin'deki Kidora'da çocuk atölyeleri ve etkinlikler: 0–3 yaş duyusal oyun, bebek yogası, resim, drama ve İngilizce oyun grubu. Yerinizi WhatsApp'tan ya da formla ayırtın.";

export const metadata: Metadata = {
  title: "Etkinlikler ve atölyeler",
  description: DESCRIPTION,
  alternates: { canonical: "/etkinlikler" },
  openGraph: {
    ...ogBase,
    title: "Etkinlikler ve atölyeler · Kidora",
    description: DESCRIPTION,
    url: absoluteUrl("/etkinlikler"),
  },
};

/** `featured`: an open event — large card with booking buttons. Other posts
 *  (past events, recaps) only link to Instagram. */
function PostCard({ post, featured }: { post: IgPost; featured?: boolean }) {
  const { title, body } = captionParts(post);
  const wa = whatsappBookingUrl(post);

  return (
    <article
      id={post.id}
      className={`scroll-mt-32 overflow-hidden rounded-blob bg-sand ${
        featured ? "sm:grid sm:grid-cols-2" : "flex flex-col"
      }`}
    >
      <a
        href={post.permalink}
        target="_blank"
        rel="noopener"
        className="relative block aspect-[3/4] bg-coral-soft"
        tabIndex={-1}
        aria-hidden="true"
      >
        {/* Plain <img>: Instagram CDN URLs are signed and expire, so they must
            not be cached by the Next image optimizer. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={postImage(post)}
          alt=""
          loading={featured ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </a>

      <div className={`flex flex-1 flex-col p-5 ${featured ? "sm:p-8" : ""}`}>
        {/* Badge sits beside the date, not on the image: posters carry their own text. */}
        <p className="flex items-center gap-2 text-xs font-semibold text-muted">
          {isRecent(post) && (
            <span className="rounded-full bg-coral-soft px-2 py-0.5 font-bold text-coral">
              Yeni
            </span>
          )}
          <time dateTime={post.timestamp}>{postDate(post)}</time> · Instagram
        </p>
        <h3
          className={`mt-1 font-display font-semibold text-ink ${
            featured ? "text-2xl sm:text-3xl" : "text-lg"
          }`}
        >
          {title}
        </h3>
        {body && (
          <p
            className={`mt-2 text-sm leading-relaxed text-muted ${
              featured ? "" : "line-clamp-4"
            }`}
          >
            {body}
          </p>
        )}

        {featured && (
        <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row sm:flex-wrap">
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-cream shadow-sm transition-transform hover:-translate-y-0.5"
            >
              WhatsApp&apos;tan yer ayırt
              <span className="sr-only"> (yeni sekmede açılır)</span>
            </a>
          )}
          <Link
            href={formBookingUrl(post)}
            className="inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold text-teal ring-2 ring-inset ring-teal/30 transition-colors hover:bg-teal-soft"
          >
            Başvur
          </Link>
        </div>
        )}
        <a
          href={post.permalink}
          target="_blank"
          rel="noopener"
          className={`${featured ? "mt-3" : "mt-auto pt-3"} inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-coral hover:underline`}
        >
          <InstagramGlyph className="h-4 w-4" />
          Instagram&apos;da gör
          <span className="sr-only"> (yeni sekmede açılır)</span>
        </a>
      </div>
    </article>
  );
}

export default async function EventsPage() {
  const posts = await getRecentPosts();
  const open = posts.filter((p) => isBookable(p));
  const past = posts.filter((p) => !isBookable(p));
  const ig = business.social.instagram;

  return (
    <div className="bg-cream pb-24 pt-28 sm:pt-36">
      <div className="mx-auto max-w-5xl px-5">
        <span className="font-display text-sm font-bold uppercase tracking-widest text-coral">
          Duyurular
        </span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink sm:text-5xl">
          Atölyelerimiz ve etkinliklerimiz
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          Minikler ve aileleri için hazırladığımız atölyeler burada. Gruplarımız
          küçük; yerinizi WhatsApp&apos;tan ya da formdan ayırtabilirsiniz.
        </p>

        {open.length > 0 ? (
          <section aria-labelledby="yaklasan" className="mt-12">
            <h2 id="yaklasan" className="sr-only">
              Yaklaşan etkinlikler
            </h2>
            <div className="grid gap-8">
              {open.map((p) => (
                <PostCard key={p.id} post={p} featured />
              ))}
            </div>
          </section>
        ) : (
          <div className="mt-12 rounded-blob bg-sand p-8 text-center sm:p-12">
            <div aria-hidden="true" className="text-4xl">🗓️</div>
            <p className="mt-3 font-display text-xl font-semibold text-ink">
              Yeni etkinlikler yakında
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Duyuruları ilk siz görmek için Instagram&apos;da bizi takip edin.
            </p>
          </div>
        )}

        {past.length > 0 && (
          <section aria-labelledby="onceki" className="mt-16">
            <h2 id="onceki" className="font-display text-2xl font-semibold text-ink">
              Geçmiş atölyelerimiz
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </section>
        )}

        {ig && (
          <div className="mt-16 flex flex-col items-start gap-5 rounded-blob bg-ink px-7 py-9 text-cream sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                Duyuruları kaçırmayın
              </h2>
              <p className="mt-1 text-cream/70">
                Yeni etkinlikleri önce Instagram&apos;da paylaşıyoruz.
              </p>
            </div>
            <a
              href={ig}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full bg-cream px-6 py-3 font-bold text-coral transition-transform hover:-translate-y-0.5"
            >
              <InstagramGlyph className="h-5 w-5" />
              @kidoracocuk
              <span className="sr-only"> (Instagram, yeni sekmede açılır)</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
