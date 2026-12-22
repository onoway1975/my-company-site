/**
 * ぷっくり文字メーカー 事前生成スクリプト
 *
 * ひらがな・カタカナ・数字・英字・記号 計228文字を
 * Nano Banana 2 で生成 → birefnet で透過化して保存する。
 *
 * Usage:
 *   npx tsx scripts/generate-characters.ts
 *
 * 事前準備:
 *   .env.local に FAL_KEY を設定
 *
 * テストモード（最初の10文字のみ）:
 *   スクリプト内の TEST_MODE = true にする
 */

import { fal } from "@fal-ai/client";
import fs from "fs";
import path from "path";

// ── .env.local を手動ロード ────────────────────────────────────────────────
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf-8").split("\n")) {
    const m = line.match(/^([^#=\s]+)\s*=\s*(.*)$/);
    if (m) {
      const [, key, val] = m;
      if (!process.env[key]) process.env[key] = val.replace(/^["']|["']$/g, "");
    }
  }
}

if (!process.env.FAL_KEY) {
  console.error("Error: FAL_KEY が設定されていません (.env.local を確認)");
  process.exit(1);
}
fal.config({ credentials: process.env.FAL_KEY });

// ── 設定 ──────────────────────────────────────────────────────────────────

/** true にすると最初の10文字のみ処理（動作確認用） */
const TEST_MODE = false;

const MAX_RETRIES = 3;
const WAIT_MS = 1000;

// ── 対象文字（228文字） ──────────────────────────────────────────────────

const CHARACTERS = [
  // ひらがな基本
  'あ', 'い', 'う', 'え', 'お',
  'か', 'き', 'く', 'け', 'こ',
  'さ', 'し', 'す', 'せ', 'そ',
  'た', 'ち', 'つ', 'て', 'と',
  'な', 'に', 'ぬ', 'ね', 'の',
  'は', 'ひ', 'ふ', 'へ', 'ほ',
  'ま', 'み', 'む', 'め', 'も',
  'や', 'ゆ', 'よ',
  'ら', 'り', 'る', 'れ', 'ろ',
  'わ', 'を', 'ん',

  // ひらがな濁音
  'が', 'ぎ', 'ぐ', 'げ', 'ご',
  'ざ', 'じ', 'ず', 'ぜ', 'ぞ',
  'だ', 'ぢ', 'づ', 'で', 'ど',
  'ば', 'び', 'ぶ', 'べ', 'ぼ',

  // ひらがな半濁音
  'ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ',

  // ひらがな拗音・促音
  'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ',
  'っ', 'ゃ', 'ゅ', 'ょ',

  // カタカナ基本
  'ア', 'イ', 'ウ', 'エ', 'オ',
  'カ', 'キ', 'ク', 'ケ', 'コ',
  'サ', 'シ', 'ス', 'セ', 'ソ',
  'タ', 'チ', 'ツ', 'テ', 'ト',
  'ナ', 'ニ', 'ヌ', 'ネ', 'ノ',
  'ハ', 'ヒ', 'フ', 'ヘ', 'ホ',
  'マ', 'ミ', 'ム', 'メ', 'モ',
  'ヤ', 'ユ', 'ヨ',
  'ラ', 'リ', 'ル', 'レ', 'ロ',
  'ワ', 'ヲ', 'ン',

  // カタカナ濁音
  'ガ', 'ギ', 'グ', 'ゲ', 'ゴ',
  'ザ', 'ジ', 'ズ', 'ゼ', 'ゾ',
  'ダ', 'ヂ', 'ヅ', 'デ', 'ド',
  'バ', 'ビ', 'ブ', 'ベ', 'ボ',

  // カタカナ半濁音
  'パ', 'ピ', 'プ', 'ペ', 'ポ',

  // カタカナ拗音・促音
  'ァ', 'ィ', 'ゥ', 'ェ', 'ォ',
  'ッ', 'ャ', 'ュ', 'ョ',

  // 長音符
  'ー',

  // 数字
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',

  // 英字（大文字）
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
  'U', 'V', 'W', 'X', 'Y', 'Z',

  // 英字（小文字）
  'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j',
  'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't',
  'u', 'v', 'w', 'x', 'y', 'z',

  // 記号
  '!', '?', '♡', '★', '&',
];

// ── ユーティリティ ────────────────────────────────────────────────────────

function getFilename(char: string): string {
  const codePoint = char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0');
  return `U${codePoint}.png`;
}

function buildPrompt(char: string): string {
  const isHiragana = /[\u3040-\u309F]/.test(char);
  const isKatakana = /[\u30A0-\u30FF]/.test(char);
  const isAlpha = /[A-Za-z]/.test(char);
  const isDigit = /[0-9]/.test(char);

  let charDescription: string;
  if (isHiragana) charDescription = `single Japanese hiragana character "${char}"`;
  else if (isKatakana) charDescription = `single Japanese katakana character "${char}"`;
  else if (isAlpha) charDescription = `single English letter "${char}"`;
  else if (isDigit) charDescription = `single number "${char}"`;
  else charDescription = `single symbol "${char}"`;

  return `A glossy 3D inflated balloon letter design of the ${charDescription}, exactly as written without translation, puffy vinyl material, hot pink gradient from #FF3B8E to #FF7AB5, rounded bubbly shape, soft specular highlights, Y2K aesthetic, centered on pure white background with generous whitespace around the character, uniform letter height and consistent size, consistent lighting from top-left, photorealistic 3D render, square composition, no additional text, no watermark`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── メイン処理 ────────────────────────────────────────────────────────────

async function main() {
  const outDir = path.join(process.cwd(), "public", "punimoji", "characters", "puni");
  fs.mkdirSync(outDir, { recursive: true });

  const chars = TEST_MODE ? CHARACTERS.slice(0, 10) : CHARACTERS;
  const total = chars.length;
  const failed: { char: string; error: string }[] = [];
  const mapping: Record<string, string> = {};

  // 既存の mapping.json があれば読み込む
  const mappingPath = path.join(outDir, "mapping.json");
  if (fs.existsSync(mappingPath)) {
    try {
      Object.assign(mapping, JSON.parse(fs.readFileSync(mappingPath, "utf-8")));
    } catch {
      // 壊れていたら無視
    }
  }

  console.log(`\nぷっくり文字 一括生成開始${TEST_MODE ? "（テストモード: 10文字）" : ""}`);
  console.log(`対象: ${total} 文字\n`);

  let generated = 0;
  let skipped = 0;

  for (let i = 0; i < total; i++) {
    const char = chars[i];
    const filename = getFilename(char);
    const outPath = path.join(outDir, filename);

    // 既存ファイルはスキップ
    if (fs.existsSync(outPath)) {
      mapping[char] = filename;
      skipped++;
      console.log(`[${i + 1}/${total}] ⏭ "${char}" → ${filename}（既存スキップ）`);
      continue;
    }

    let success = false;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const prompt = buildPrompt(char);

        // Step 1: Nano Banana 2 で画像生成
        const result = await fal.subscribe("fal-ai/nano-banana-2", {
          input: {
            prompt,
            aspect_ratio: "1:1",
            resolution: "1K",
          },
        });

        const imageUrl = (result as { data: { images: { url: string }[] } }).data
          .images[0]?.url;

        if (!imageUrl) {
          throw new Error("画像URLが返されませんでした");
        }

        // Step 2: birefnet で背景透過
        let finalUrl = imageUrl;
        try {
          const bgResult = await fal.subscribe("fal-ai/birefnet", {
            input: {
              image_url: imageUrl,
            },
          });
          const transparentUrl = (
            bgResult as { data: { image: { url: string } } }
          ).data.image?.url;
          if (transparentUrl) {
            finalUrl = transparentUrl;
          } else {
            console.warn(`         ⚠ birefnet: 透過画像なし、元画像を使用`);
          }
        } catch (bgErr) {
          console.warn(
            `         ⚠ birefnet 失敗、元画像を使用: ${bgErr instanceof Error ? bgErr.message : bgErr}`
          );
        }

        // Step 3: ダウンロード＆保存
        const res = await fetch(finalUrl);
        if (!res.ok) throw new Error(`ダウンロード失敗: HTTP ${res.status}`);
        const buffer = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(outPath, buffer);

        mapping[char] = filename;
        generated++;
        success = true;
        console.log(`[${i + 1}/${total}] ✓ "${char}" → ${filename}`);
        break;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (attempt < MAX_RETRIES) {
          console.warn(
            `[${i + 1}/${total}] ✗ "${char}" リトライ ${attempt}/${MAX_RETRIES}: ${msg}`
          );
          await sleep(2000 * attempt);
        } else {
          console.error(
            `[${i + 1}/${total}] ✗ "${char}" 失敗（${MAX_RETRIES}回リトライ済み）: ${msg}`
          );
          failed.push({ char, error: msg });
        }
      }
    }

    // レート制限対策
    if (success) {
      await sleep(WAIT_MS);
    }
  }

  // mapping.json 書き出し
  fs.writeFileSync(mappingPath, JSON.stringify(mapping, null, 2) + "\n", "utf-8");

  // 失敗リスト書き出し
  const failedPath = path.join(process.cwd(), "scripts", "failed-chars.txt");
  if (failed.length > 0) {
    const lines = failed.map((f) => `${f.char}\t${getFilename(f.char)}\t${f.error}`);
    fs.writeFileSync(failedPath, lines.join("\n") + "\n", "utf-8");
  } else if (fs.existsSync(failedPath)) {
    fs.unlinkSync(failedPath);
  }

  // サマリー
  console.log("\n" + "─".repeat(50));
  console.log(`完了！`);
  console.log(`  生成: ${generated} 文字`);
  console.log(`  スキップ: ${skipped} 文字（既存）`);
  console.log(`  失敗: ${failed.length} 文字`);
  if (failed.length > 0) {
    console.log(`  失敗リスト: scripts/failed-chars.txt`);
    console.log(`  失敗文字: ${failed.map((f) => f.char).join(", ")}`);
  }
  console.log(`  出力先: public/punimoji/characters/puni/`);
  console.log(`  マッピング: public/punimoji/characters/puni/mapping.json`);
}

main().catch((e) => {
  console.error("予期しないエラー:", e);
  process.exit(1);
});
