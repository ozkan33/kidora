/**
 * Instagram feed → site announcements (/etkinlikler + home-page banner).
 *
 * The practice announces events only on Instagram, so Instagram is the source
 * of truth: whatever the admin posts shows up here, no second place to update.
 *
 * Data source:
 *   - INSTAGRAM_ACCESS_TOKEN set → official Instagram API (Instagram Login),
 *     GET graph.instagram.com/me/media. Needs @kidoracocuk to be a
 *     professional (Business/Creator) account + a Meta app. Long-lived tokens
 *     last 60 days and must be refreshed (see TODO below).
 *   - not set → DUMMY_POSTS below (same shape as the API response), so the UI
 *     can be built and reviewed before the Meta app exists.
 *
 * Responses are cached and re-fetched at most every 15 minutes (ISR), so a new
 * post appears on the site within ~15 minutes without a redeploy.
 */
import { whatsappUrl } from "@/lib/seo";

/** Subset of the Instagram API media object we use. */
export type IgPost = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
};

const REVALIDATE_SECONDS = 900;
const FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";

// ⚠️ FALLBACK DATA (bookable events are marked in EVENTS below)
// Photo rule (KVKK): never publish a post photo that shows children. Use an
// instructor snapshot from a reel instead, or /etkinlikler/placeholder.webp. — used only while INSTAGRAM_ACCESS_TOKEN is unset.
// Real @kidoracocuk captions (read Dec 2 2026); images are placeholders
// until real post photos are approved for public/etkinlikler/ (KVKK).
const DUMMY_POSTS: IgPost[] = [
  {
    // Announced as a story, which expires: no post link, so it links to the profile.
    id: "ocak-2027",
    caption:
      "❄️ Kıştan sevgi dolu bir anıyı çerçevelerimize yerleştiriyoruz.\nPsikolog Özge Tan ile bağlanma, duygu paylaşımı ve birlikte üretme.\n👶 1–6 yaş arası çocuklar ve ebeveynleri\n📅 Ocak ayı boyunca her cumartesi\n⏰ 14.00–17.00",
    media_type: "IMAGE",
    media_url: "/etkinlikler/ocak-2027.webp",
    permalink: "https://www.instagram.com/kidoracocuk/",
    timestamp: "2026-12-28T09:00:00+0000",
  },
  {
    id: "Dgc30eKohgv",
    caption:
      "☃️❄️ Yeni yılın en tatlı heyecanı KIDORA'da! ❤️\nMinik eller, kocaman hayaller ve bolca kahkaha! 🎄✨\nEbeveynlerimizle birlikte kar taneciklerinin neşesini yaşayacağımız, kendi kardan adamlarımızı yapacağımız sıcacık bir atölyeye davetlisiniz! ⛄️\n📅 Aralık ayı boyunca her cumartesi\n⏰ 15.00 – 17.00\n📍 Kidora\n👶 1–3 ve 3–6 yaş grupları\n❤️ Atölyelerimize ilk kez katılacak ailelerimize öncelik tanınır ve katılım ücretsizdir.\nKontenjan ve kayıt detayları için bizimle iletişime geçmeyi unutmayın!\n🎁 Yeni yılın mutluluğunu birlikte üretelim, birlikte paylaşalım!\n#Kidora #KardanAdamAtölyesi #ebeveynçocukatölyesi #yeniyıletkinliği #Erdemli",
    media_type: "IMAGE",
    media_url: "/etkinlikler/Dgc30eKohgv.webp",
    permalink: "https://www.instagram.com/p/Dgc30eKohgv/",
    timestamp: "2026-12-02T09:00:00+0000",
  },
  {
    id: "DgQGh8doa8P",
    caption:
      "✨ Kidora ile tanışmaya hazır mısınız? 💛\nMiniklerin hayal gücünü keşfedeceği, eğlenirken öğreneceği keyifli atölyelerimize davetlisiniz! 🎨\nÜstelik demo atölyelerimiz tamamen ÜCRETSİZ! 🥳\nKidora'nın renkli dünyasını deneyimlemek için siz de bize katılın. 🌈\n📩 Detaylı bilgi ve katılım için bizimle iletişime geçin!\n#kidora #erdemli #çocuk #aile #çocukgelişimi",
    media_type: "VIDEO",
    media_url: "/etkinlikler/DgQGh8doa8P.webp",
    thumbnail_url: "/etkinlikler/DgQGh8doa8P.webp",
    permalink: "https://www.instagram.com/reel/DgQGh8doa8P/",
    timestamp: "2026-11-27T09:00:00+0000",
  },
  {
    id: "Df-D41nR_ln",
    caption:
      "🎨🧸 Minik eller keşfetti, hayal güçleri özgürce uçuştu, dostluklar oyunlarla pekişti. Her anı mutlulukla dolu çocuk oyun atölyelerimizde hem eğlendik hem öğrendik. 🌈✨\nÇünkü çocukluk, en güzel oyunlarla ve unutulmaz anılarla büyür! 💫\n#erdemli #kidora #ailedanışmanlık #çocuk",
    media_type: "VIDEO",
    media_url: "/etkinlikler/Df-D41nR_ln.webp",
    thumbnail_url: "/etkinlikler/Df-D41nR_ln.webp",
    permalink: "https://www.instagram.com/reel/Df-D41nR_ln/",
    timestamp: "2026-11-20T09:00:00+0000",
  },
  {
    id: "Df2LdaNsNQu",
    caption:
      "🎭 Minik kalpler, büyük hayaller! 💗\nÇocuğunuzla birlikte eğlenceli, yaratıcı ve unutulmaz bir deneyime hazır mısınız?\nAnne-Çocuk Drama Atölyemizde birlikte keşfedecek, hayal gücümüzü özgür bırakacak, oyunlarla bağlarımızı güçlendireceğiz. 🌸\n👩‍👧 4-8 yaş çocuklar ve anneleri için\n📅 28 Kasım 2026 Cumartesi\n⏰ 15.00\n📍 Erdemli Kidora\n🎟️ Katılım ücretsizdir!\nKontenjan ve organizasyon için ön kayıt gereklidir.\n💌 Siz de bu güzel deneyimin bir parçası olmak için yerinizi ayırtmayı unutmayın!\n#kidora #çocuk #aile #ebeveyn #erdemli",
    media_type: "IMAGE",
    media_url: "/etkinlikler/Df2LdaNsNQu.webp",
    permalink: "https://www.instagram.com/p/Df2LdaNsNQu/",
    timestamp: "2026-11-17T09:00:00+0000",
  },
  {
    id: "DfRVojOkY2v",
    caption:
      "Şeref Algür hocamız eşliğinde gerçekleştirdiğimiz Psikodrama Atölyemize gösterdiğiniz yoğun ilgi, değerli katkılarınız ve güzel enerjiniz için gönülden teşekkür ederiz. 🌸\nHer bir katılımcımızla bu özel yolculuğu paylaşmak bizim için çok kıymetliydi.\nKiDORA ailesi olarak, birlikte nice güzel buluşmalara, paylaşımlara ve keşiflere… 💙\n#kidora #erdemli #şerefalgur #psikodrama",
    media_type: "IMAGE",
    media_url: "/etkinlikler/DfRVojOkY2v.webp",
    permalink: "https://www.instagram.com/p/DfRVojOkY2v/",
    timestamp: "2026-11-02T09:00:00+0000",
  },
  {
    id: "De4W6pWs5Nq",
    caption:
      "🇹🇷❤️ 29 Ekim Cumhuriyet Bayramı'na özel, Kidora'da Demo Atölyesi! ❤️🇹🇷\nCumhuriyet coşkusunu miniklerimizle birlikte kutluyor, eğlence ve keşif dolu bir gün için sizleri Kidora'ya davet ediyoruz! 🇹🇷✨\n🎨 Her yaş grubuna özel hazırlanan demo derslerimizde çocuklarımız keşfederken, siz de Kidora'nın renkli atölye dünyasını yakından tanıyabilirsiniz.\n📅 Demo Atölyesi Saatlerimiz 🔴 12–18 ay: 11.00–12.00 🔵 18–24 ay: 12.00–13.00 🔴 24–36 ay: 13.00–14.00\n❤️🤍 Kırmızı-beyaz giyinmeyi unutmayın!\n📌 Katılım için ön kayıt ve rezervasyon gereklidir. Kontenjanınızı ayırmak için bizimle iletişime geçebilirsiniz.\nCumhuriyetimizin neşesini, çocuklarımızın mutluluğuyla çoğaltalım! 🇹🇷❤️\n#kidora #29ekimcumhuriyetbayramı🇹🇷 #erdemli #çocuk #atölye",
    media_type: "IMAGE",
    media_url: "/etkinlikler/De4W6pWs5Nq.webp",
    permalink: "https://www.instagram.com/p/De4W6pWs5Nq/",
    timestamp: "2026-10-24T09:00:00+0000",
  },
  {
    id: "DerTQb2Mo9Q",
    caption:
      "🎭 Kendini keşfetmeye, duygularına alan açmaya ve yeni bir deneyime hazır mısın? 💫\nBazen kendimizi anlamanın yolu, başka hikâyelere dokunmaktan geçer… 💗\nŞeref Algur ile Yetişkinlere Yönelik Psikodrama Atölyesi'nde kendinle ve başkalarıyla yeni bir karşılaşmaya davetlisin! 🌿\nDuygularını keşfetmek, kendini daha yakından tanımak ve farklı bakış açıları kazanmak için bu özel deneyimde sen de yerini al.\n📅 31 Ekim Cumartesi 🕐 13.00\n📌 Sınırlı kontenjan! 📩 Kayıt ve detaylı bilgi için bizimle iletişime geçin.\n✨ Kendine yeni bir kapı açmak için bu yolculuğa sen de katıl!\n📍 KİDORA Özel Aile Danışma Merkezi\n#kidora #psikodrama #yetişkinatölyesi #şerefalgur #erdemli",
    media_type: "IMAGE",
    media_url: "/etkinlikler/DerTQb2Mo9Q.webp",
    permalink: "https://www.instagram.com/p/DerTQb2Mo9Q/",
    timestamp: "2026-10-19T09:00:00+0000",
  },
];

/**
 * Which posts are bookable events — Instagram can't tell us, so this is
 * curated by hand until the admin portal exists. Keyed by the post's
 * shortcode (the part after /p/ or /reel/ in its link), or by id for stories.
 *   title:         shown on the card, WhatsApp text and lead email
 *   emoji:         icon on the home-page pill (posters are unreadable that small)
 *   when:          short date/price line on the home-page pill
 *   bookableUntil: last day (Istanbul time) booking buttons are shown;
 *                  omit for open-ended offers
 * Posts not listed here are shown without booking buttons.
 */
const EVENTS: Record<
  string,
  { title: string; emoji?: string; when?: string; bookableUntil?: string }
> = {
  "ocak-2027": { title: "Kış Temalı Ebeveyn-Çocuk Atölyesi", emoji: "❄️", when: "Ocakta her cumartesi 14:00", bookableUntil: "2027-01-30" },
  Dgc30eKohgv: { title: "Yılbaşına Özel Ebeveynli Kardan Adam Atölyesi", emoji: "☃️", when: "Her Cumartesi 15:00 · Ücretsiz", bookableUntil: "2026-12-26" },
  DgQGh8doa8P: { title: "Ücretsiz Demo Atölyeleri", bookableUntil: "2026-11-30" },
  Df2LdaNsNQu: { title: "Anne-Çocuk Drama Atölyesi", bookableUntil: "2026-11-28" },
  De4W6pWs5Nq: { title: "29 Ekim'e Özel Demo Atölyesi", bookableUntil: "2026-10-29" },
  DerTQb2Mo9Q: { title: "Yetişkinlere Yönelik Psikodrama Atölyesi", bookableUntil: "2026-10-31" },
};

const eventFor = (p: IgPost) =>
  EVENTS[p.permalink.match(/\/(?:p|reel|tv)\/([^/?#]+)/)?.[1] ?? p.id];

/** Icon for the home-page pill. */
export const eventEmoji = (p: IgPost) => eventFor(p)?.emoji ?? "🎨";

/** Short "when · price" line for the home-page pill, if curated. */
export const eventWhen = (p: IgPost) => eventFor(p)?.when;

/** Listed in EVENTS and its last booking day hasn't passed. */
export function isBookable(p: IgPost, now = Date.now()) {
  const ev = eventFor(p);
  if (!ev) return false;
  return !ev.bookableUntil || now <= Date.parse(`${ev.bookableUntil}T23:59:59+03:00`);
}

/**
 * Latest posts, newest first. Never throws: on API failure it returns [] so
 * the page falls back to its empty state instead of erroring.
 */
export async function getRecentPosts(limit = 12): Promise<IgPost[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return DUMMY_POSTS.slice(0, limit);

  // TODO: long-lived tokens expire after 60 days. Refresh them with
  // GET graph.instagram.com/refresh_access_token (e.g. a monthly cron that
  // stores the new token in Supabase) — or re-paste a fresh token manually.
  const url = `https://graph.instagram.com/me/media?fields=${FIELDS}&limit=${limit}&access_token=${token}`;
  try {
    const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) {
      console.error("[kidora] instagram feed failed:", res.status, await res.text());
      return [];
    }
    const json = (await res.json()) as { data?: IgPost[] };
    return json.data ?? [];
  } catch (err) {
    console.error("[kidora] instagram feed failed:", err);
    return [];
  }
}

// ── Presentation helpers ────────────────────────────────────────────────────

const stripTags = (s: string) =>
  s.replace(/(^|\s)#[\p{L}\p{N}_]+/gu, "").replace(/[ \t]+/g, " ").trim();

const trimEmoji = (s: string) =>
  s.replace(/^[\p{Extended_Pictographic}\p{Regional_Indicator}️‍\s]+|[\p{Extended_Pictographic}\p{Regional_Indicator}️‍\s]+$/gu, "");

const clip = (s: string, max: number) =>
  s.length <= max ? s : `${s.slice(0, max).replace(/\s+\S*$/, "")}…`;

/**
 * Caption → title (first non-empty line) + body (the rest), hashtags removed.
 * Admins don't need to follow a format; this just reads like a headline.
 */
export function captionParts(post: IgPost) {
  const lines = stripTags(post.caption ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  // Curated title: the whole caption (hook line included) becomes the body.
  const ev = eventFor(post);
  if (ev) return { title: ev.title, body: clip(lines.join(" "), 240) };
  const [rawFirst = "Instagram paylaşımı", ...rest] = lines;
  // Decorative emoji around the headline ("🎭 …", "… 💗") aren't the title.
  const first = trimEmoji(rawFirst) || rawFirst;
  // One-paragraph captions: the first sentence (ended by . ! ? … or an
  // emoji) becomes the title.
  const m = first.length > 60 ? first.match(/[.!?…]\s|\p{Extended_Pictographic}️?\s/u) : null;
  const end = m?.index !== undefined ? m.index + m[0].trimEnd().length : 0;
  const title = trimEmoji(end > 0 ? first.slice(0, end) : first);
  const lead = end > 0 ? [trimEmoji(first.slice(end))].filter(Boolean) : [];
  return {
    title: clip(title, 90),
    body: clip([...lead, ...rest].join(" "), 240),
  };
}

/** Image to show: videos use their poster frame. */
export const postImage = (p: IgPost) =>
  p.media_type === "VIDEO" ? (p.thumbnail_url ?? p.media_url) : p.media_url;

const dateFmt = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "Europe/Istanbul",
  day: "numeric",
  month: "long",
});

/** "1 Aralık" */
export const postDate = (p: IgPost) => dateFmt.format(new Date(p.timestamp));

/** Posted within the last 7 days → gets a "Yeni" badge. */
export const isRecent = (p: IgPost, now = Date.now()) =>
  now - Date.parse(p.timestamp) < 7 * 24 * 60 * 60 * 1000;

/** WhatsApp chat pre-filled with a booking request for this post. */
export const whatsappBookingUrl = (p: IgPost) =>
  whatsappUrl(
    `Merhaba 👋 Instagram'da paylaştığınız "${captionParts(p).title}" etkinliği için yer ayırtmak istiyorum.`,
  );

/** Site booking form, pre-filled with this post's title. */
export const formBookingUrl = (p: IgPost) =>
  `/schedule?etkinlik=${encodeURIComponent(captionParts(p).title)}`;
