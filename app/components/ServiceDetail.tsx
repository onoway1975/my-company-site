import Image from "next/image";
import Link from "next/link";
import { BodyPageType } from "./BodyPageType";
import { Button } from "./Button";
import { ContactSection } from "./ContactSection";
import { getWork } from "../data/works";

export type ServiceDetailProps = {
  path: string;
  en: string;
  name: string;
  heading: string;
  lead: string;
  scope: string[];
  steps: { title: string; text: string }[];
  workSlugs: string[];
  youtube?: { id: string; title: string };
  faqs: { q: string; a: string }[];
  other: { href: string; label: string };
};

const inner = "max-w-7xl mx-auto rounded-[2rem] px-8 md:px-12 py-14 md:py-20";
const h2 = "text-2xl md:text-3xl font-bold text-ink mb-10";

export function ServiceDetail(p: ServiceDetailProps) {
  const url = `https://ciraf.jp${p.path}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: p.name,
        serviceType: p.name,
        description: p.lead,
        url,
        provider: { "@id": "https://ciraf.jp/#organization" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ホーム", item: "https://ciraf.jp/" },
          { "@type": "ListItem", position: 2, name: "サービス", item: "https://ciraf.jp/service/" },
          { "@type": "ListItem", position: 3, name: p.name, item: url },
        ],
      },
    ],
  };
  const works = p.workSlugs.flatMap((s) => getWork(s) ?? []);

  return (
    <>
      <BodyPageType type="service_detail" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="pt-6 pb-3 px-4 lg:px-6">
        <div className={`${inner} bg-white`}>
          <nav aria-label="パンくずリスト" className="text-xs text-muted mb-8">
            <Link href="/" className="hover:text-ink">ホーム</Link>
            {" / "}
            <Link href="/service" className="hover:text-ink">サービス</Link>
            {" / "}
            <span aria-current="page">{p.name}</span>
          </nav>
          <p className="text-xs tracking-[0.15em] text-ink uppercase mb-4">{p.en}</p>
          <h1 className="text-3xl md:text-5xl font-bold text-ink leading-tight mb-6">{p.heading}</h1>
          <p className="text-base text-[#333333] leading-[1.9] max-w-2xl">{p.lead}</p>
        </div>
      </section>

      <section className="py-3 px-4 lg:px-6">
        <div className={`${inner} bg-surface`}>
          <h2 className={h2}>{p.name}で対応できること</h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
            {p.scope.map((s) => (
              <li key={s} className="text-base text-[#333333] leading-relaxed border-b border-border pb-4">{s}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-3 px-4 lg:px-6">
        <div className={`${inner} bg-white`}>
          <h2 className={h2}>{p.name}の実績</h2>
          {p.youtube && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${p.youtube.id}`}
              title={p.youtube.title}
              loading="lazy"
              allow="encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="w-full max-w-4xl aspect-video rounded-[1.25rem] mb-10"
            />
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {works.map((w) => (
              <Link
                key={w.slug}
                href={`/works/${w.slug}`}
                data-gtm-click="works_card"
                data-gtm-location="service_detail"
                data-gtm-label={w.slug}
                className="group block border border-[#e8e8e8] rounded-[1.25rem] p-5 hover:shadow-md transition-shadow duration-200"
              >
                {!p.youtube && w.thumbnail && (
                  <Image
                    src={w.thumbnail}
                    alt={w.title}
                    width={800}
                    height={600}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="w-full aspect-[4/3] object-cover rounded-[0.75rem] mb-4"
                  />
                )}
                <h3 className="text-base font-bold text-ink mb-2">{w.title}</h3>
                <p className="text-sm text-[#333333] leading-relaxed">{w.description}</p>
              </Link>
            ))}
          </div>
          <div className="mt-10">
            <Button href="/works" data-gtm-click="nav_link" data-gtm-location="service_detail" data-gtm-label="view_all_works">実績をすべて見る</Button>
          </div>
        </div>
      </section>

      <section className="py-3 px-4 lg:px-6">
        <div className={`${inner} bg-surface`}>
          <h2 className={h2}>進め方</h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {p.steps.map((s, i) => (
              <li key={s.title} className="bg-white border border-[#e8e8e8] rounded-[1.25rem] p-6">
                <h3 className="text-lg font-bold text-ink mb-3">{i + 1}. {s.title}</h3>
                <p className="text-sm text-[#333333] leading-relaxed">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-3 px-4 lg:px-6">
        <div className={`${inner} bg-white`}>
          <h2 className={h2}>よくある質問</h2>
          <dl className="max-w-3xl space-y-8">
            {p.faqs.map((f) => (
              <div key={f.q}>
                <dt className="text-base font-bold text-ink mb-2">{f.q}</dt>
                <dd className="text-base text-[#333333] leading-[1.9]">{f.a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10">
            <Link href={p.other.href} className="text-sm text-ink underline underline-offset-4">{p.other.label}</Link>
          </p>
        </div>
      </section>

      <ContactSection />
    </>
  );
}
