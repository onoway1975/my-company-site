import type { Metadata } from "next";
import { ServiceDetail } from "../../components/ServiceDetail";

const description =
  "東京・渋谷のシラフ株式会社の動画制作・映像制作サービス。イメージムービーなどの映像を、企画・構成から撮影ディレクション、モーショングラフィックスまで手がけます。Webサイトとの連動もご相談ください。";

export const metadata: Metadata = {
  title: "動画制作・映像制作",
  description,
  alternates: { canonical: "https://ciraf.jp/service/video/" },
  openGraph: {
    title: "動画制作・映像制作 | シラフ株式会社",
    description,
    url: "https://ciraf.jp/service/video/",
    images: ["https://ciraf.jp/og-image.jpg"],
  },
};

export default function VideoServicePage() {
  return (
    <ServiceDetail
      path="/service/video/"
      en="Video Production"
      name="動画制作"
      heading="動画制作を、Webと一緒に考える。"
      lead="シラフ株式会社は、東京・渋谷を拠点に動画制作・映像制作を手がけています。企画・構成から撮影ディレクション、モーショングラフィックスまで対応し、Webサイトと連動した動画もご相談いただけます。"
      scope={[
        "TV・CMほか、映像の企画・制作",
        "コンテンツ構成・ストーリーボード設計",
        "撮影・キャスティング・モーションの設計",
        "撮影ディレクション",
        "モーショングラフィックス",
        "動画リメイク・ショート動画最適化",
      ]}
      workSlugs={["kyuplus"]}
      youtube={{ id: "8loyWZ_4hv8", title: "灸PLUS イメージムービー" }}
      steps={[
        { title: "企画", text: "目的とトーンを整理し、コンテンツ構成やストーリーボードを設計します。" },
        { title: "設計", text: "撮影、キャスティング、モーションなど、制作に必要な内容を設計します。" },
        { title: "制作", text: "撮影ディレクションやモーショングラフィックスを通じて、映像に仕上げます。" },
        { title: "運用", text: "SNS運用や、ショート動画への最適化にも対応します。" },
      ]}
      faqs={[
        { q: "構成が決まっていなくても相談できますか？", a: "はい。企画・構成の段階からご相談いただけます。" },
        { q: "Webサイトとあわせて依頼できますか？", a: "はい。Webと動画を連動させたキャンペーンなど、あわせてご相談いただけます。" },
        { q: "既存の動画をSNS向けに作り直せますか？", a: "はい。動画のリメイクや、ショート動画への最適化に対応しています。" },
      ]}
      other={{ href: "/service/web", label: "Web制作について見る" }}
    />
  );
}
