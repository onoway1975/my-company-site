import Script from "next/script";
import PunimojiClient from "./components/PunimojiClient";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "ぷっくり文字メーカーは無料ですか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "完全無料です。会員登録もアプリのインストールも不要で、スマホのブラウザからすぐに使えます。1日の利用回数に上限はありません。",
      },
    },
    {
      "@type": "Question",
      name: "どんな文字が入力できますか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "ひらがな・カタカナ・英字（大文字・小文字）・数字・一部の記号（！？♡☆等）に対応しています。最大10文字まで入力できます。現在、漢字には対応しておりません。",
      },
    },
    {
      "@type": "Question",
      name: "生成した画像の背景は透過されますか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "はい、背景透過PNGとしてダウンロードできます。Instagramストーリーや写真にそのまま重ねて使えます。",
      },
    },
    {
      "@type": "Question",
      name: "うちわ文字やネームボードに使えますか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "はい、推し活のうちわ文字やネームボードの素材として最適です。背景透過PNGなので、お好みの台紙に貼り付けてお使いいただけます。",
      },
    },
    {
      "@type": "Question",
      name: "インスタストーリーで使うにはどうすればいいですか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "画像を保存したら、Instagramのストーリー作成画面で「スタンプ」→「写真」から選ぶだけ。詳しい使い方ガイドも用意しています。",
      },
    },
    {
      "@type": "Question",
      name: "商用利用はできますか？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "個人利用の範囲でお楽しみください。商用利用（販売・広告素材等）はご遠慮いただいております。",
      },
    },
  ],
};

export default function PunimojiPage() {
  return (
    <>
      <Script
        id="punimoji-faq-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <PunimojiClient />
    </>
  );
}
