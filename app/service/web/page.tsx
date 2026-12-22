import type { Metadata } from "next";
import { ServiceDetail } from "../../components/ServiceDetail";

const description =
  "東京・渋谷のWeb制作会社、シラフ株式会社のWeb制作サービス。ブランドサイト、採用サイト、キャンペーンサイトを、企画・設計・デザインから実装、公開後の運用まで一貫して制作します。";

export const metadata: Metadata = {
  title: "Web制作（企画・デザイン・開発・運用）",
  description,
  alternates: { canonical: "https://ciraf.jp/service/web/" },
  openGraph: {
    title: "Web制作（企画・デザイン・開発・運用） | シラフ株式会社",
    description,
    url: "https://ciraf.jp/service/web/",
    images: ["https://ciraf.jp/og-image.jpg"],
  },
};

export default function WebServicePage() {
  return (
    <ServiceDetail
      path="/service/web/"
      en="Web Production"
      name="Web制作"
      heading="Web制作を、企画から運用まで。"
      lead="シラフ株式会社は、東京・渋谷を拠点とするWeb制作会社です。ブランドサイト、採用サイト、キャンペーンサイトなどを、企画・設計・デザイン・実装・運用まで一貫して手がけます。"
      scope={[
        "UXプランニング・情報設計",
        "UI/UXデザイン・アートディレクション",
        "フロントエンド開発（Next.js / TypeScript）",
        "システム・アプリ開発",
        "CMS導入・開発",
        "ECサイト構築・運営支援",
        "コンテンツ更新・SEO対策",
        "GA4/GSC分析・ABテスト設計",
      ]}
      workSlugs={["dondabada", "tg-recruit", "satoyama", "rirekisho", "hydration", "hqw"]}
      steps={[
        { title: "企画", text: "目的達成のために必要な体験・情報構造を企画し、ワイヤーフレームや導線設計に落とし込みます。" },
        { title: "設計", text: "UIデザイン、情報設計、ビジュアル設計を通じて、実装を見据えたデザインを作り込みます。" },
        { title: "制作", text: "目的に合わせた技術で、フロントエンドからバックエンドまで実装します。" },
        { title: "運用", text: "公開後もデータに基づいた改善を行い、継続的な成果創出を支援します。" },
      ]}
      faqs={[
        { q: "企画が固まっていない段階でも相談できますか？", a: "はい。「どこに相談すればいいか分からない」「ブランドの方向性を整理したい」という段階のご相談もお受けしています。" },
        { q: "デザインだけ、実装だけなど、一部の工程でも依頼できますか？", a: "はい。企画・設計・制作・運用のうち、ご希望のフェーズからご依頼いただけます。" },
        { q: "公開後の更新や改善も依頼できますか？", a: "はい。コンテンツ更新、SEO対策、GA4やSearch Consoleの分析、改善の実施に対応しています。" },
        { q: "動画制作もあわせて依頼できますか？", a: "はい。Webサイトと動画をあわせてご相談いただけます。" },
      ]}
      other={{ href: "/service/video", label: "動画制作について見る" }}
    />
  );
}
