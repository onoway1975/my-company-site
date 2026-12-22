/**
 * ぷに文字 PNG → WebP 一括最適化スクリプト
 *
 * public/punimoji/characters/puni/ 配下のPNGを
 * 512x512 WebP に変換して webp/ サブディレクトリに保存する。
 * 元PNGは削除しない。mapping.json を .webp パスに更新する。
 *
 * Usage:
 *   npx tsx scripts/optimize-characters.ts
 */

import sharp from "sharp";
import fs from "fs";
import path from "path";

const BASE_DIR = path.join(process.cwd(), "public", "punimoji", "characters", "puni");
const WEBP_DIR = path.join(BASE_DIR, "webp");
const MAPPING_PATH = path.join(BASE_DIR, "mapping.json");

const RESIZE = 512;
const WEBP_QUALITY = 85;

async function main() {
  // mapping.json 読み込み
  if (!fs.existsSync(MAPPING_PATH)) {
    console.error("Error: mapping.json が見つかりません");
    process.exit(1);
  }
  const mapping: Record<string, string> = JSON.parse(
    fs.readFileSync(MAPPING_PATH, "utf-8")
  );

  // webp ディレクトリ作成
  fs.mkdirSync(WEBP_DIR, { recursive: true });

  const entries = Object.entries(mapping);
  const total = entries.length;
  let processed = 0;
  let skipped = 0;
  let totalOrigSize = 0;
  let totalWebpSize = 0;

  console.log(`\nWebP 最適化開始 — 対象: ${total} ファイル\n`);

  const newMapping: Record<string, string> = {};

  for (const [char, pngFilename] of entries) {
    const pngPath = path.join(BASE_DIR, pngFilename);
    const baseName = path.basename(pngFilename, path.extname(pngFilename));
    const webpFilename = `${baseName}.webp`;
    const webpRelPath = `webp/${webpFilename}`;
    const webpPath = path.join(WEBP_DIR, webpFilename);

    if (!fs.existsSync(pngPath)) {
      console.warn(`[${processed + skipped + 1}/${total}] ⚠ "${char}" 元ファイルなし: ${pngFilename}`);
      skipped++;
      newMapping[char] = pngFilename; // 元のまま
      continue;
    }

    try {
      const origStat = fs.statSync(pngPath);
      totalOrigSize += origStat.size;

      await sharp(pngPath)
        .resize(RESIZE, RESIZE, {
          fit: "contain",
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .webp({ quality: WEBP_QUALITY, alphaQuality: 100 })
        .toFile(webpPath);

      const webpStat = fs.statSync(webpPath);
      totalWebpSize += webpStat.size;

      newMapping[char] = webpRelPath;
      processed++;

      const reduction = ((1 - webpStat.size / origStat.size) * 100).toFixed(0);
      console.log(
        `[${processed + skipped}/${total}] ✓ "${char}" ${(origStat.size / 1024).toFixed(0)}KB → ${(webpStat.size / 1024).toFixed(0)}KB (−${reduction}%)`
      );
    } catch (e) {
      console.error(
        `[${processed + skipped + 1}/${total}] ✗ "${char}" エラー: ${e instanceof Error ? e.message : e}`
      );
      skipped++;
      newMapping[char] = pngFilename; // 元のまま
    }
  }

  // mapping.json 更新
  fs.writeFileSync(MAPPING_PATH, JSON.stringify(newMapping, null, 2) + "\n", "utf-8");

  // サマリー
  const origMB = (totalOrigSize / 1024 / 1024).toFixed(1);
  const webpMB = (totalWebpSize / 1024 / 1024).toFixed(1);
  const reductionPct = totalOrigSize > 0
    ? ((1 - totalWebpSize / totalOrigSize) * 100).toFixed(0)
    : "0";

  console.log("\n" + "─".repeat(50));
  console.log(`完了！`);
  console.log(`  処理: ${processed} ファイル`);
  console.log(`  スキップ: ${skipped} ファイル`);
  console.log(`  元サイズ合計: ${origMB} MB`);
  console.log(`  WebPサイズ合計: ${webpMB} MB`);
  console.log(`  削減率: ${reductionPct}%`);
  console.log(`  出力先: public/punimoji/characters/puni/webp/`);
  console.log(`  mapping.json: 更新済み`);
}

main().catch((e) => {
  console.error("予期しないエラー:", e);
  process.exit(1);
});
