// Vercel build (vercel.json: buildCommand "node build.mjs", outputDirectory "public").
// 1. Checks that the generated locale catalog is current.
// 2. Copies the static app into public/.
// 3. Imports the full character illustrations (hosted on fal.media) into public/assets/characters/.
//    A failed download is not fatal: the app falls back to the local stand images.
// 4. Writes public/data/build-info.js (version, imported art and the Supabase URL and publishable key
//    from the SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY environment variables) and public/sw.js (offline cache list).
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { loadCatalogs, checkCatalogs, render as renderLocales } from './scripts/build-locales.mjs';

const OUT = 'public';
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const sha = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7);
const version = pkg.version + (sha ? '+' + sha : '');

const { catalogs, problems } = await loadCatalogs();
problems.push(...checkCatalogs(catalogs));
if ((await readFile('locales/catalog.js', 'utf8')) !== renderLocales(catalogs)) problems.push('locales/catalog.js is out of date: run npm run locales');
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const f of ['index.html', 'privacy.html', 'manifest.webmanifest', 'icon.svg', 'sw.js']) await cp(f, path.join(OUT, f));
for (const d of ['assets', 'engine', 'vendor', 'data', 'game', 'ui', 'styles']) await cp(d, path.join(OUT, d), { recursive: true, filter: s => !s.endsWith('.md') });
await mkdir(path.join(OUT, 'locales'), { recursive: true });
await cp('locales/catalog.js', path.join(OUT, 'locales/catalog.js'));

const CHARACTERS = {
  'genzo-joy': 'https://v3b.fal.media/files/b/0ab55d10/Lh8YOYGslELohUmoVbFtU_a_clean_high_detail_anime_style_full_body_charact.png',
  'genzo-sad': 'https://v3b.fal.media/files/b/0ab55d13/3wfG-qmwg1Y4XeIeAK2Tn_a_detailed_high_quality_anime_style_character_ill.png',
  'genzo-angry': 'https://v3b.fal.media/files/b/0ab55d13/oMYZO_F33q2JU1HRVXW1D_full_body_character_illustration_on_a_transparent.png',
  'genzo-neutral': 'https://v3b.fal.media/files/b/0ab55d14/kNjpHRUCttSd-bRhw70r5_a_clean_high_detail_anime_style_full_body_illustr.png',
  'genzo-laugh': 'https://v3b.fal.media/files/b/0ab55d14/_mqF0cL4Js2X3HUEYUwfj_a_full_body_anime_style_illustration_character_cut.png',
  'elena-think': 'https://v3b.fal.media/files/b/0ab55d15/7mXXo8Q5wzbLqcEpMp-2z_a_crisp_detailed_anime_style_full_body_character.png',
  'elena-welcome': 'https://v3b.fal.media/files/b/0ab55d16/hYvWqwSeDYxAbkMv-2I0U_a_clean_anime_style_illustration_on_a_transparent.png',
  'elena-shy': 'https://v3b.fal.media/files/b/0ab55d16/5LgeCt_aLXEHrw0ijOoEa_a_full_body_high_detail_anime_style_illustration.png',
  'elena-joy': 'https://v3b.fal.media/files/b/0ab55d17/-7KZIpG39Dh8vVDt_XCfH_a_highly_detailed_anime_style_full_body_character.png',
  'elena-neutral': 'https://v3b.fal.media/files/b/0ab55d17/h7Keo6CEzcaGI2OKiizMg_a_clean_high_detail_anime_style_full_body_illustr.png',
  'elena-laugh': 'https://v3b.fal.media/files/b/0ab55d18/9qW5ldp5--cc1t_BFTfkQ_a_detailed_anime_style_full_body_character_illustr.png',
  'elena-cheer': 'https://v3b.fal.media/files/b/0ab55d18/4vcQl14FUrJ_hTG_aPKOx_a_high_quality_anime_style_full_body_character_ill.png',
  'elena-surprise': 'https://v3b.fal.media/files/b/0ab55d19/2lP-PjLKQy1fqpO-x1Kxz_a_high_detail_anime_style_illustration_on_a_transp.png',
  'elena-wave': 'https://v3b.fal.media/files/b/0ab55d1a/FKLqYTmqJ96bm-TLirMoG_a_clean_png_style_anime_illustration_on_a_transpar.png',
  'elena-proud': 'https://v3b.fal.media/files/b/0ab55d1a/pUIxPLJmYlBhkgwPwIryt_a_clean_high_detail_anime_style_full_body_charact.png',
  'tsumugi-joy': 'https://v3b.fal.media/files/b/0ab55d1f/rNd52iZw80n8j86R3jJNL_upload.png',
  'tsumugi-angry': 'https://v3b.fal.media/files/b/0ab55d1f/FN9oL99HzRJymjyDPF5GP_upload.png',
  'tsumugi-sad': 'https://v3b.fal.media/files/b/0ab55d20/_Nkd1Xlz4BpFpH4WH6gwn_upload.png',
  'tsumugi-laugh': 'https://v3b.fal.media/files/b/0ab55d20/_5qnrL53A_kz2bodcIYBU_upload.png',
  'tsumugi-shy': 'https://v3b.fal.media/files/b/0ab55d21/dbbKRLq7EcnzQnmte4DVK_upload.png',
  'naoto-joy': 'https://v3b.fal.media/files/b/0ab55d21/ojV5JFcjJLoNysomNnSG2_upload.png',
  'naoto-angry': 'https://v3b.fal.media/files/b/0ab55d22/cxUuKkkpd2y7iJbebeX0y_upload.png',
  'naoto-sad': 'https://v3b.fal.media/files/b/0ab55d23/iIbRCb935Qxjh2WTBq2UV_upload.png',
  'naoto-laugh': 'https://v3b.fal.media/files/b/0ab55d23/0zeKZ4OCkh4laTfVPHZ-j_upload.png',
  'naoto-shy': 'https://v3b.fal.media/files/b/0ab55d24/n6GYhWUqp4ZElr9gCUzGs_upload.png'
};

function imageType(b) {
  if (b.toString('hex', 0, 8) === '89504e470d0a1a0a') return 'png';
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}
const art = {};
await mkdir(path.join(OUT, 'assets/characters'), { recursive: true });
const queue = Object.entries(CHARACTERS);
await Promise.all(Array.from({ length: 5 }, async () => {
  while (queue.length) {
    const [key, url] = queue.shift();
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!res.ok) throw Error('HTTP ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer()), ext = imageType(buf);
      if (!ext || buf.length < 10000) throw Error('not an image');
      await writeFile(path.join(OUT, 'assets/characters', key + '.' + ext), buf);
      art[key] = ext;
    } catch (e) { console.warn('Character art fallback:', key, String(e)); }
  }
}));
console.log(`Character art imported: ${Object.keys(art).length} / ${Object.keys(CHARACTERS).length}`);

// Supabase: only the URL and the publishable key (safe in the browser, access is limited by RLS).
const supabaseUrl = (process.env.SUPABASE_URL || '').trim(), supabaseKey = (process.env.SUPABASE_PUBLISHABLE_KEY || '').trim();
if (/^sb_secret_/.test(supabaseKey) || /"role"\s*:\s*"service_role"/.test(Buffer.from(supabaseKey.split('.')[1] || '', 'base64').toString())) { console.error('SUPABASE_PUBLISHABLE_KEY must be the publishable key, not a secret key'); process.exit(1); }
const supabase = supabaseUrl && supabaseKey ? { url: supabaseUrl.replace(/\/+$/, ''), key: supabaseKey } : null;
console.log(supabase ? 'Supabase: ' + supabase.url : 'Supabase: not configured (set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY)');
await writeFile(path.join(OUT, 'data/build-info.js'), '/* Generated by build.mjs. */\nwindow.KB_VERSION = ' + JSON.stringify(version) + ';\nwindow.KB_ASSETS = ' + JSON.stringify({ characters: art }) + ';\nwindow.KB_SUPABASE = ' + JSON.stringify(supabase) + ';\n');

// Offline cache: the app shell plus small images. Large character art is cached as it is viewed.
async function list(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await list(p));
    else out.push(p);
  }
  return out;
}
const files = [];
for (const f of await list(OUT)) {
  const rel = path.relative(OUT, f).split(path.sep).join('/');
  if (rel === 'sw.js' || rel.startsWith('assets/characters/')) continue;
  if ((await stat(f)).size > 400000) continue;
  files.push('./' + rel);
}
files.push('./');
const sw = (await readFile('sw.js', 'utf8')).replace("const VERSION = 'dev';", 'const VERSION = ' + JSON.stringify(version) + ';').replace('const PRECACHE = [];', 'const PRECACHE = ' + JSON.stringify(files) + ';');
await writeFile(path.join(OUT, 'sw.js'), sw);
console.log(`Built ${version}: ${files.length} files precached`);
