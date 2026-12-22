"use client";

import { useEffect, useState, useRef, useCallback } from "react";

// ── 調整パラメータ ──────────────────────────────────────────────────────
const TARGET_HEIGHT = 400; // 出力時の文字高さ（px）
const PADDING = 40;        // 画像全体の上下左右余白（px）
const LETTER_SPACING = 10; // 文字間スペース（マイナス値で重ねることも可）

type Mapping = Record<string, string>;

let mappingCache: Mapping | null = null;

async function loadMapping(): Promise<Mapping> {
  if (mappingCache) return mappingCache;
  const res = await fetch("/punimoji/characters/puni/mapping.json");
  if (!res.ok) throw new Error("mapping.json の読み込みに失敗しました");
  mappingCache = (await res.json()) as Mapping;
  return mappingCache;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`画像の読み込みに失敗: ${src}`));
    img.src = src;
  });
}

/** 画像内の非透明ピクセルのバウンディングボックスを検出 */
function getBoundingBox(img: HTMLImageElement): {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
} {
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = img.width;
  tempCanvas.height = img.height;
  const ctx = tempCanvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, img.width, img.height).data;

  let minX = img.width,
    maxX = 0,
    minY = img.height,
    maxY = 0;

  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const alpha = data[(y * img.width + x) * 4 + 3];
      if (alpha > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // 完全に透明な画像のフォールバック
  if (minX > maxX || minY > maxY) {
    return { left: 0, right: img.width - 1, top: 0, bottom: img.height - 1, width: img.width, height: img.height };
  }

  return {
    left: minX,
    right: maxX,
    top: minY,
    bottom: maxY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

export default function ComposedPunimojiView({
  word,
  onClose,
}: {
  word: string;
  onClose: () => void;
}) {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const compose = useCallback(async () => {
    try {
      setError(null);
      const mapping = await loadMapping();
      const chars = [...word];

      // 対応外文字チェック
      const unsupported = chars.filter((c) => !mapping[c]);
      if (unsupported.length > 0) {
        setError(
          `次の文字は未対応です: ${unsupported.join("、")}（ひらがな・カタカナ・英数字・一部記号のみ対応）`
        );
        return;
      }

      // 画像を並列読み込み
      const images = await Promise.all(
        chars.map((c) =>
          loadImage(`/punimoji/characters/puni/${mapping[c]}`)
        )
      );

      // 各画像のバウンディングボックス検出
      const bboxes = images.map(getBoundingBox);

      // 各文字を TARGET_HEIGHT 基準でスケール
      const scaledChars = images.map((img, i) => {
        const bbox = bboxes[i];
        const scale = TARGET_HEIGHT / bbox.height;
        return {
          img,
          bbox,
          scaledWidth: bbox.width * scale,
          scale,
        };
      });

      // Canvas全体サイズを計算
      const totalWidth =
        scaledChars.reduce((acc, c) => acc + c.scaledWidth, 0) +
        (scaledChars.length - 1) * LETTER_SPACING +
        PADDING * 2;
      const totalHeight = TARGET_HEIGHT + PADDING * 2;

      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = totalWidth;
      canvas.height = totalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.clearRect(0, 0, totalWidth, totalHeight);

      // 各文字をトリミング＆スケーリングして描画
      let currentX = PADDING;
      for (const { img, bbox, scaledWidth, scale } of scaledChars) {
        ctx.drawImage(
          img,
          bbox.left, bbox.top,       // ソース切り抜き位置
          bbox.width, bbox.height,    // ソース切り抜きサイズ
          currentX, PADDING,          // 描画位置
          scaledWidth, TARGET_HEIGHT  // 描画サイズ
        );
        currentX += scaledWidth + LETTER_SPACING;
      }

      setImageDataUrl(canvas.toDataURL("image/png"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "合成に失敗しました");
    }
  }, [word]);

  useEffect(() => {
    compose();
  }, [compose]);

  const handleXShare = () => {
    const text = `「${word}」をぷっくり文字で作ったよ🩷\n\n#ぷっくり文字メーカー\nhttps://ciraf.jp/punimoji/`;
    const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const handleSave = async () => {
    if (!imageDataUrl) return;
    setDownloading(true);
    try {
      // dataURL → Blob
      const res = await fetch(imageDataUrl);
      const pngBlob = await res.blob();

      const isTouchDevice = navigator.maxTouchPoints > 0;

      if (isTouchDevice) {
        const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ぷに文字 - ${word}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#FFE4EF;min-height:100vh;font-family:sans-serif;-webkit-user-select:none;user-select:none;padding:20px}
.image-wrapper{display:block;width:100%;max-width:500px;margin:20px auto;background:white;border-radius:24px;padding:20px;box-shadow:0 4px 16px rgba(255,59,142,0.1)}
.image-wrapper img{display:block;width:100%;height:auto;-webkit-user-select:auto;user-select:auto;-webkit-touch-callout:default;pointer-events:auto}
p{text-align:center;color:#8B7A9A;font-size:14px;margin:20px 0}
.btn{display:block;margin:20px auto;background:#FF3B8E;color:white;border:none;border-radius:9999px;padding:16px 32px;font-size:16px;font-weight:700;cursor:pointer;text-decoration:none;text-align:center;width:fit-content}
</style>
</head>
<body>
<figure class="image-wrapper"><img src="${imageDataUrl}" alt="ぷに文字: ${word}"></figure>
<p>👆 <strong style="color:#FF3B8E">白い背景部分</strong>を長押し<br>→「写真に追加」で保存できます</p>
<a class="btn" href="javascript:history.back()">← 結果に戻る</a>
</body>
</html>`;
        const htmlBlob = new Blob([html], { type: "text/html;charset=utf-8" });
        const blobUrl = URL.createObjectURL(htmlBlob);
        window.location.href = blobUrl;
      } else {
        const url = URL.createObjectURL(pngBlob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `punimoji-${word}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.error("Download error:", e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "rgba(255,245,247,0.97)",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "24px 20px 60px",
        animation: "puniFadeIn 0.3s ease",
      }}
    >
      {/* Header */}
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          display: "flex",
          justifyContent: "flex-start",
          marginBottom: 16,
        }}
      >
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            fontSize: 14,
            fontWeight: 700,
            color: "#FF3B8E",
            cursor: "pointer",
            padding: "8px 0",
            fontFamily: "'LINE Seed JP', sans-serif",
          }}
        >
          &larr; もう一度
        </button>
      </div>

      {/* Hidden canvas */}
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {/* Image */}
      {imageDataUrl && (
        <div
          className="card-puni"
          style={{
            width: "100%",
            maxWidth: 400,
            padding: 16,
            marginBottom: 16,
            overflow: "hidden",
          }}
        >
          <img
            src={imageDataUrl}
            alt={`ぷに文字: ${word}`}
            style={{
              width: "100%",
              borderRadius: 24,
              display: "block",
            }}
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <p
          style={{
            fontSize: 13,
            color: "#E91E7A",
            textAlign: "center",
            marginBottom: 16,
            fontWeight: 500,
            maxWidth: 400,
          }}
        >
          {error}
        </p>
      )}

      {/* Word label */}
      <p
        style={{
          fontSize: 20,
          fontWeight: 700,
          color: "#2D1B3D",
          marginBottom: 8,
          textAlign: "center",
        }}
      >
        「{word}」
      </p>

      {/* Style label */}
      <p
        style={{
          fontSize: 14,
          fontWeight: 500,
          color: "#8B7A9A",
          marginBottom: 20,
          textAlign: "center",
        }}
      >
        🩷 ぷに で作成（組み合わせ）
      </p>

      {/* Save button */}
      {imageDataUrl && (
        <>
          <button
            className="btn-puni"
            onClick={handleSave}
            disabled={downloading}
            style={{
              width: "100%",
              maxWidth: 320,
              marginBottom: 12,
              opacity: downloading ? 0.6 : 1,
            }}
          >
            {downloading ? "⏳ 準備中…" : "📥 画像を保存"}
          </button>

          {/* X share button */}
          <button
            className="btn-x-share"
            onClick={handleXShare}
            aria-label={`「${word}」をXでシェアする`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              width="18"
              height="18"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            𝕏 でシェア
          </button>

          {/* How-to link */}
          <a
            href="/punimoji/how-to/"
            style={{
              display: "block",
              width: "100%",
              maxWidth: 320,
              padding: "14px 0",
              borderRadius: 9999,
              border: "2px solid #FFD9E3",
              background: "white",
              color: "#FF3B8E",
              fontSize: 14,
              fontWeight: 700,
              textAlign: "center",
              textDecoration: "none",
              marginBottom: 32,
            }}
          >
            📷 ストーリーで使う方法
          </a>
        </>
      )}
    </div>
  );
}
