import type { Metadata } from "next";
import { absoluteUrl, business, ogBase } from "@/lib/seo";

/*
 * KVKK Aydınlatma Metni (Law No. 6698, Art. 10).
 * DRAFT written from the site's real data flows (web form → Zoho Mail SMTP,
 * Vercel hosting + Analytics, WhatsApp). Have it reviewed by a lawyer before
 * relying on it, and update it whenever a new processor or purpose is added.
 */

const DESCRIPTION =
  "Kidora Aile Danışma Merkezi kişisel verilerin korunması hakkında aydınlatma metni (6698 sayılı KVKK).";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni",
  description: DESCRIPTION,
  alternates: { canonical: "/kvkk" },
  openGraph: {
    ...ogBase,
    title: "KVKK Aydınlatma Metni · Kidora",
    description: DESCRIPTION,
    url: absoluteUrl("/kvkk"),
  },
};

const UPDATED = "3 Aralık 2026";

export default function KvkkPage() {
  const { legalName, address, email } = business;
  const fullAddress = `${address.street}, ${address.locality} / ${address.region}`;

  return (
    <div className="bg-cream pb-24 pt-28 sm:pt-36">
      <article className="mx-auto max-w-3xl px-5 text-ink">
        <span className="font-display text-sm font-bold uppercase tracking-widest text-coral">
          Gizlilik
        </span>
        <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">
          KVKK Aydınlatma Metni
        </h1>
        <p className="mt-3 text-sm text-muted">Son güncelleme: {UPDATED}</p>

        <div className="mt-10 space-y-10 leading-relaxed text-muted [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-ink [&_li]:mt-1.5 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          <p>
            {legalName} olarak kişisel verilerinizin güvenliğine önem
            veriyoruz. Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu
            (&quot;KVKK&quot;) 10. maddesi uyarınca, kişisel verilerinizi nasıl
            işlediğimizi açıklamak için hazırlanmıştır.
          </p>

          <section>
            <h2>1. Veri sorumlusu</h2>
            <p className="mt-3">
              {legalName}
              <br />
              {fullAddress}
              <br />
              E-posta: <a href={`mailto:${email}`} className="font-semibold text-coral hover:underline">{email}</a>
            </p>
          </section>

          <section>
            <h2>2. Hangi kişisel verileri işliyoruz?</h2>
            <ul>
              <li>
                <strong className="text-ink">Kimlik ve iletişim bilgileri:</strong> adınız,
                telefon numaranız ve (paylaşırsanız) e-posta adresiniz.
              </li>
              <li>
                <strong className="text-ink">Başvuru bilgileri:</strong> çocuğunuzun yaşı,
                tercih ettiğiniz gün/saat, başvurduğunuz etkinlik ve bize yazdığınız mesaj
                (hepsi isteğe bağlıdır).
              </li>
              <li>
                <strong className="text-ink">Yazışmalar:</strong> WhatsApp, e-posta veya telefon
                yoluyla bizimle paylaştığınız bilgiler.
              </li>
              <li>
                <strong className="text-ink">Site kullanım bilgileri:</strong> çerez kullanmayan,
                kişiyi tanımlamayan ziyaret istatistikleri ile kötüye kullanımı önlemek için
                kısa süreli tutulan teknik kayıtlar (ör. IP adresi).
              </li>
            </ul>
            <p className="mt-3">
              Formdaki mesaj alanına lütfen sağlık bilgisi gibi özel nitelikli kişisel
              veri yazmayın; bu konuları görüşmede yüz yüze konuşabiliriz.
            </p>
          </section>

          <section>
            <h2>3. Hangi amaçlarla işliyoruz?</h2>
            <ul>
              <li>Randevu ve etkinlik başvurunuza dönüş yapmak, yerinizi teyit etmek,</li>
              <li>Sorularınızı yanıtlamak ve size uygun programı birlikte planlamak,</li>
              <li>Hizmetlerimizi sunmak ve geliştirmek,</li>
              <li>Web sitemizin güvenliğini sağlamak ve kötüye kullanımı önlemek,</li>
              <li>Yasal yükümlülüklerimizi yerine getirmek.</li>
            </ul>
          </section>

          <section>
            <h2>4. Toplama yöntemi ve hukuki sebep</h2>
            <p className="mt-3">
              Kişisel verileriniz; web sitemizdeki formlar, WhatsApp, e-posta ve telefon
              aracılığıyla, kısmen otomatik yollarla toplanır. Verileriniz KVKK 5. maddesinin
              2. fıkrasındaki şu hukuki sebeplere dayanılarak işlenir:
            </p>
            <ul>
              <li>Bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması (c bendi),</li>
              <li>Hukuki yükümlülüğümüzü yerine getirebilmemiz için zorunlu olması (ç bendi),</li>
              <li>
                Temel hak ve özgürlüklerinize zarar vermemek kaydıyla meşru menfaatlerimiz için
                zorunlu olması (f bendi).
              </li>
            </ul>
          </section>

          <section>
            <h2>5. Kişisel verileriniz kimlere aktarılır?</h2>
            <p className="mt-3">
              Verilerinizi satmıyor ve pazarlama amacıyla kimseyle paylaşmıyoruz. Yalnızca
              hizmetlerimizi yürütmek için çalıştığımız şu tedarikçilere, gerekli olduğu
              ölçüde aktarılır:
            </p>
            <ul>
              <li>E-posta hizmeti: Zoho Corporation (sunucuları yurt dışında),</li>
              <li>Web sitesi barındırma ve ziyaret istatistikleri: Vercel Inc. (yurt dışı),</li>
              <li>Anlık mesajlaşma: WhatsApp / Meta Platforms (yurt dışı).</li>
            </ul>
            <p className="mt-3">
              Yurt dışına aktarım, KVKK 9. maddesinde öngörülen şartlara uygun olarak yapılır.
              Ayrıca yasal zorunluluk hâlinde yetkili kamu kurum ve kuruluşlarıyla
              paylaşılabilir.
            </p>
          </section>

          <section>
            <h2>6. Ne kadar süre saklıyoruz?</h2>
            <p className="mt-3">
              Başvuru ve iletişim bilgilerinizi en fazla 2 yıl saklarız. Bu sürenin sonunda
              verileriniz silinir veya anonim hâle getirilir; yasal bir saklama yükümlülüğü
              varsa o süre esas alınır.
            </p>
          </section>

          <section>
            <h2>7. Haklarınız</h2>
            <p className="mt-3">KVKK 11. maddesi uyarınca bize başvurarak:</p>
            <ul>
              <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme,</li>
              <li>İşlenmişse buna ilişkin bilgi talep etme,</li>
              <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,</li>
              <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,</li>
              <li>Eksik veya yanlış işlenmişse düzeltilmesini isteme,</li>
              <li>KVKK 7. maddesi çerçevesinde silinmesini veya yok edilmesini isteme,</li>
              <li>
                Düzeltme, silme ve yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere
                bildirilmesini isteme,
              </li>
              <li>
                Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç
                çıkmasına itiraz etme,
              </li>
              <li>
                Kanuna aykırı işlenmesi sebebiyle zarara uğramanız hâlinde zararın
                giderilmesini talep etme
              </li>
            </ul>
            <p className="mt-3">haklarına sahipsiniz.</p>
          </section>

          <section>
            <h2>8. Bize nasıl başvurabilirsiniz?</h2>
            <p className="mt-3">
              Taleplerinizi <a href={`mailto:${email}`} className="font-semibold text-coral hover:underline">{email}</a>{" "}
              adresine e-posta ile veya {fullAddress} adresine yazılı olarak iletebilirsiniz.
              Başvurunuzu en geç 30 gün içinde ücretsiz olarak sonuçlandırırız.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
