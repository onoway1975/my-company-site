"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { type StyleId } from "@/lib/punimoji-prompt";
import WordInput from "./WordInput";
import ResultView from "./ResultView";
import ComposedPunimojiView from "./ComposedPunimojiView";
import History, { type HistoryItem } from "./History";

const EXPECTED_DURATION = 60000; // 60秒

const STORAGE_KEY = "punimoji_history";
const MAX_HISTORY = 20;

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryItem[];
  } catch {
    return [];
  }
}

function saveHistory(items: HistoryItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)));
}

export default function PunimojiClient() {
  const [word, setWord] = useState("");
  const [style, setStyle] = useState<StyleId>("puni");
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Result state
  const [resultWord, setResultWord] = useState("");
  const [resultStyle, setResultStyle] = useState<StyleId>("puni");
  const [resultImageUrl, setResultImageUrl] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [showComposed, setShowComposed] = useState(false);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const handleGenerate = useCallback(
    async (overrideWord?: string, overrideStyle?: StyleId) => {
      const w = overrideWord ?? word;
      const s = overrideStyle ?? style;
      if (!w.trim()) return;

      setIsGenerating(true);
      setError(null);
      setProgress(0);

      // プログレスバー開始
      const startTime = Date.now();
      progressRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        let p: number;
        if (elapsed < EXPECTED_DURATION * 0.9) {
          p = (elapsed / EXPECTED_DURATION) * 90;
        } else {
          const extra = elapsed - EXPECTED_DURATION * 0.9;
          p = 90 + Math.min(9, extra / 3000);
        }
        setProgress(Math.min(99, p));
      }, 100);

      try {
        const res = await fetch("/api/punimoji/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ word: w.trim(), style: s }),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "エラーが発生しました");
          setIsGenerating(false);
          return;
        }

        if (data.remainingToday !== undefined) {
          setRemaining(data.remainingToday);
        }

        // 100%にしてから少し待って結果表示
        setProgress(100);
        await new Promise((r) => setTimeout(r, 300));

        // Show result
        setResultWord(w.trim());
        setResultStyle(s);
        setResultImageUrl(data.imageUrl);
        setShowResult(true);

        // Save to history
        const item: HistoryItem = {
          id: crypto.randomUUID(),
          word: w.trim(),
          style: s,
          imageUrl: data.imageUrl,
          createdAt: new Date().toISOString(),
        };
        const updated = [item, ...history].slice(0, MAX_HISTORY);
        setHistory(updated);
        saveHistory(updated);
      } catch {
        setError("ぷに生成に失敗しました。もう一度お試しください");
      } finally {
        if (progressRef.current) clearInterval(progressRef.current);
        setIsGenerating(false);
        setProgress(0);
      }
    },
    [word, style, history]
  );

  const handleRegenerate = (newStyle: StyleId) => {
    setShowResult(false);
    handleGenerate(resultWord, newStyle);
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setResultWord(item.word);
    setResultStyle(item.style);
    setResultImageUrl(item.imageUrl);
    setShowResult(true);
  };

  return (
    <>
      <div
        className="bg-sunburst"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "20px 20px 80px",
          position: "relative",
        }}
      >
        <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 720, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {/* Service info banner */}
          <div className="service-pause-banner" style={{ background: "linear-gradient(180deg, #FF7AB5 0%, #FF3B8E 100%)", margin: "0 auto 8px" }}>
            <h3>🩷 組み合わせモードで復活！</h3>
            <p>
              無料・無制限でぷに文字が作れます。<br />
              ひらがな・カタカナ・英数字・一部記号に対応しています。
            </p>
          </div>

          {/* Title image */}
          <img
            src="/punimoji/title.png"
            alt="ぷっくり文字メーカー｜無料で作れる3D文字ツール"
            className="puni-title-img"
            style={{
              width: "88%",
              maxWidth: 600,
              marginTop: 0,
            }}
          />

          <h1
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              padding: 0,
              margin: -1,
              overflow: "hidden",
              clip: "rect(0,0,0,0)",
              whiteSpace: "nowrap",
              borderWidth: 0,
            }}
          >
            ぷっくり文字メーカー｜ぷくぷく文字・ぷに文字を無料で作る
          </h1>

          <p
            style={{
              fontSize: 16,
              fontWeight: 500,
              color: "#8B7A9A",
              marginBottom: 16,
              textAlign: "center",
            }}
          >
            好きな言葉をぷっくり文字・ぷくぷく文字に
          </p>

          {/* Word input */}
          <div style={{ marginBottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
            <WordInput word={word} onChange={setWord} />
          </div>

          {/* Compose button */}
          <button
            className="btn-puni"
            disabled={!word.trim()}
            onClick={() => setShowComposed(true)}
            style={{ width: "100%", maxWidth: 280, marginBottom: 12 }}
          >
            🩷 ぷに文字作成（無料）
          </button>

          {/* How-to link */}
          <a
            href="/punimoji/how-to/"
            style={{
              display: "block",
              width: "100%",
              maxWidth: 280,
              padding: "14px 0",
              borderRadius: 9999,
              border: "2px solid #FFD9E3",
              background: "white",
              color: "#FF3B8E",
              fontSize: 14,
              fontWeight: 700,
              textAlign: "center",
              textDecoration: "none",
              marginBottom: 24,
            }}
          >
            📷 ストーリーで使う方法
          </a>

          {/* Error */}
          {error && (
            <p
              style={{
                fontSize: 13,
                color: "#E91E7A",
                textAlign: "center",
                marginBottom: 8,
                fontWeight: 500,
              }}
            >
              {error}
            </p>
          )}

          {/* Remaining */}
          {remaining !== null && (
            <p
              style={{
                fontSize: 12,
                color: "#8B7A9A",
                textAlign: "center",
                marginBottom: 32,
              }}
            >
              今日あと {remaining} 回
            </p>
          )}

          {/* Divider */}
          {history.length > 0 && (
            <div
              style={{
                width: "100%",
                height: 1,
                background: "#FFD9E3",
                marginBottom: 24,
              }}
            />
          )}

          {/* History */}
          <History items={history} onSelect={handleHistorySelect} />

          {/* About / Features / Use cases / FAQ section for SEO */}
          <section style={{ width: "100%", marginTop: 48 }}>
            <div className="card-puni" style={{ textAlign: "left" }}>
              {/* Section 1: サービス説明 */}
              <h2 style={{ fontSize: 18, fontWeight: 700, color: "#2D1B3D", marginBottom: 20, textAlign: "center" }}>
                ぷっくり文字メーカー（ぷくぷく文字メーカー）とは？
              </h2>
              <p style={{ fontSize: 14, lineHeight: 1.8, color: "#6B5A7A", marginBottom: 24 }}>
                ぷっくり文字メーカーは、好きな言葉を入力するだけで<strong style={{ color: "#2D1B3D" }}>ぷっくりとした3Dバルーン文字（ぷに文字・ぷくぷく文字）</strong>を作れる完全無料の文字メーカーです。ひらがな・カタカナ・英数字・一部記号に対応し、<strong style={{ color: "#2D1B3D" }}>1日の利用回数に上限なし</strong>。生成した画像は背景透過PNGとしてダウンロードでき、インスタストーリー・うちわ文字・ネームボードなど推し活素材にそのまま使えます。会員登録やアプリのインストールは一切不要で、スマホのブラウザからすぐにご利用いただけます。
              </p>

              {/* Section 2: 5つの特徴 */}
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#2D1B3D", marginBottom: 12 }}>
                5つの特徴
              </h3>
              <ul style={{ fontSize: 14, lineHeight: 2.2, color: "#6B5A7A", marginBottom: 24, paddingLeft: 0, listStyle: "none" }}>
                <li><strong style={{ color: "#2D1B3D" }}>完全無料＆無制限</strong> — 回数制限なし。何度でも作り直しOK</li>
                <li><strong style={{ color: "#2D1B3D" }}>背景透過PNG</strong> — ストーリーやうちわにそのまま貼れる</li>
                <li><strong style={{ color: "#2D1B3D" }}>ひらがな〜英数字まで対応</strong> — 推し名・チーム名もカバー</li>
                <li><strong style={{ color: "#2D1B3D" }}>スマホだけで完結</strong> — アプリ不要、ブラウザで即生成</li>
                <li><strong style={{ color: "#2D1B3D" }}>高画質3Dデザイン</strong> — ぷっくりバルーン風のかわいい文字</li>
              </ul>

              {/* Section 3: 使い方・活用シーン */}
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#2D1B3D", marginBottom: 12 }}>
                こんなシーンで使えます
              </h3>
              <ul style={{ fontSize: 14, lineHeight: 2, color: "#6B5A7A", marginBottom: 24, paddingLeft: 0, listStyle: "none" }}>
                <li>🎤 推し活のうちわ文字・ネームボード・応援ボード</li>
                <li>📷 Instagramストーリー・リールの装飾スタンプ</li>
                <li>💬 LINEのトーク背景・プロフィール画像</li>
                <li>🎂 誕生日カード・メッセージ画像</li>
                <li>🎮 Discordアイコン・配信サムネイル</li>
                <li>🎁 オリジナルグッズ・ステッカー素材</li>
              </ul>

              {/* Section 4: よくある質問（10問） */}
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#2D1B3D", marginBottom: 12 }}>
                よくある質問
              </h3>
              <dl style={{ fontSize: 14, lineHeight: 1.8, color: "#6B5A7A" }}>
                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. 利用料金はかかりますか？
                </dt>
                <dd style={{ marginBottom: 16, marginLeft: 0 }}>
                  完全無料です。会員登録もアプリのインストールも不要で、ブラウザからすぐに使えます。
                </dd>

                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. 1日に何回使えますか？
                </dt>
                <dd style={{ marginBottom: 16, marginLeft: 0 }}>
                  回数制限はありません。何度でも好きなだけ作成できます。
                </dd>

                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. どんな文字が入力できますか？
                </dt>
                <dd style={{ marginBottom: 16, marginLeft: 0 }}>
                  ひらがな・カタカナ・英字（大文字・小文字）・数字・一部の記号（！？♡☆等）に対応しています。
                </dd>

                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. 漢字は使えますか？
                </dt>
                <dd style={{ marginBottom: 16, marginLeft: 0 }}>
                  現在のバージョンでは漢字には対応しておりません。ひらがな・カタカナ・英数字をご利用ください。
                </dd>

                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. 最大何文字まで入力できますか？
                </dt>
                <dd style={{ marginBottom: 16, marginLeft: 0 }}>
                  最大10文字まで入力できます。長い言葉は2回に分けて作成し、画像編集アプリで並べるのがおすすめです。
                </dd>

                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. 生成した画像の背景は透過されますか？
                </dt>
                <dd style={{ marginBottom: 16, marginLeft: 0 }}>
                  はい、背景透過PNGとしてダウンロードできます。写真やストーリーにそのまま重ねて使えます。
                </dd>

                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. うちわ文字やネームボードに使えますか？
                </dt>
                <dd style={{ marginBottom: 16, marginLeft: 0 }}>
                  はい、推し活のうちわ文字やネームボードの素材として最適です。背景透過PNGなので、お好みの台紙に貼り付けてお使いいただけます。
                </dd>

                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. インスタストーリーで使うにはどうすればいいですか？
                </dt>
                <dd style={{ marginBottom: 16, marginLeft: 0 }}>
                  画像を保存したら、ストーリー作成画面で「スタンプ」→「写真」から選ぶだけ。
                  <a href="/punimoji/how-to/" style={{ color: "#FF3B8E", fontWeight: 500, marginLeft: 4 }}>
                    詳しい使い方ガイドはこちら
                  </a>
                </dd>

                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. 商用利用はできますか？
                </dt>
                <dd style={{ marginBottom: 16, marginLeft: 0 }}>
                  個人利用の範囲でお楽しみください。商用利用（販売・広告素材等）はご遠慮いただいております。
                </dd>

                <dt style={{ fontWeight: 700, color: "#2D1B3D", marginBottom: 4 }}>
                  Q. スマホでもPCでも使えますか？
                </dt>
                <dd style={{ marginBottom: 0, marginLeft: 0 }}>
                  はい、スマホ・タブレット・PCいずれのブラウザからもご利用いただけます。アプリのインストールは不要です。
                </dd>
              </dl>
            </div>
          </section>
        </div>
      </div>

      {/* Loading overlay */}
      {isGenerating && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            background: "rgba(255,59,142,0.15)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              fontSize: 40,
              animation: "puniFloat 1.2s ease-in-out infinite",
              display: "flex",
              gap: 8,
            }}
          >
            <span style={{ animationDelay: "0s", animation: "puniFloat 1.2s ease-in-out infinite" }}>🫧</span>
            <span style={{ animationDelay: "0.2s", animation: "puniFloat 1.2s ease-in-out 0.2s infinite" }}>🫧</span>
            <span style={{ animationDelay: "0.4s", animation: "puniFloat 1.2s ease-in-out 0.4s infinite" }}>🫧</span>
          </div>
          <p
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#2D1B3D",
            }}
          >
            ぷっくり作成中...
          </p>
          <div className="progress-container">
            <div
              className="progress-bar"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p
            style={{
              fontSize: 13,
              color: "#8B7A9A",
            }}
          >
            ぷっくりするまで1分くらい待ってね 🫧
          </p>
        </div>
      )}

      {/* Result view */}
      {showResult && resultImageUrl && (
        <ResultView
          word={resultWord}
          style={resultStyle}
          imageUrl={resultImageUrl}
          onClose={() => setShowResult(false)}
          onRegenerate={handleRegenerate}
        />
      )}

      {/* Composed view */}
      {showComposed && word.trim() && (
        <ComposedPunimojiView
          word={word.trim()}
          onClose={() => setShowComposed(false)}
        />
      )}
    </>
  );
}
