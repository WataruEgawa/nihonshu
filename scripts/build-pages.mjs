// Static, crawlable guide pages (/sake/ and /sake/<prefecture>/) plus sitemap.xml and robots.txt.
// The app itself routes with #/..., which search engines do not index, so these pages are the
// entry points from search. Japanese only for now. They describe regions and list brand names;
// tasting records, recommendations and shop links stay inside the app behind the age check.

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const prefFull = (id, name) => id === 'hokkaido' ? name : id === 'tokyo' ? name + '都' : id === 'osaka' || id === 'kyoto' ? name + '府' : name + '県';

function layout({ site, path, title, description, crumbs, body }) {
  const url = site + path;
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + p })) };
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#faf8f1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="酒蔵紀行">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(site)}/assets/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/assets/icon.png">
<script src="/appearance.js"></script>
<link rel="stylesheet" href="/styles/base.css">
<link rel="stylesheet" href="/styles/guide.css">
<link rel="stylesheet" href="/styles/night.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body class="guide">
<header id="top"><div class="bar"><a class="brand" href="/"><img src="/icon.svg" alt="" width="44" height="44"><div><b>酒蔵紀行</b><small>SAKAGURA KIKO</small></div></a></div></header>
<main class="wrap">
<nav class="crumbs" aria-label="パンくずリスト">${crumbs.map(([name, p], i) => i === crumbs.length - 1 ? `<span aria-current="page">${esc(name)}</span>` : `<a href="${esc(p)}">${esc(name)}</a>`).join(' › ')}</nav>
${body}
</main>
<footer class="wrap guide-foot"><p class="note">お酒は20歳になってから。飲酒運転は法律で禁止されています。妊娠中・授乳期の飲酒は控えましょう。</p>
<p class="note">銘柄・酒蔵の情報は公式サイトなどをもとにした学習用の要約で、各社とは関係ありません。<a href="/about/">酒蔵紀行について</a>・<a href="/privacy.html">プライバシーポリシー</a></p></footer>
</body>
</html>
`;
}

// brands: rows of [name, kana, brewery, prefecture ID, town] from supabase/seed/sake_brands.tsv.
export function renderPages({ places, catalog, text, brands, site }) {
  site = site.replace(/\/+$/, '');
  const t = k => text[k] ?? '';
  const name = id => prefFull(id, t('pref.' + id + '.name'));
  const byPref = new Map(places.prefectures.map(p => [p.id, []]));
  for (const [n, kana, brewery, pref, town] of brands) if (byPref.has(pref)) byPref.get(pref).push({ n, kana, brewery, town });
  const pages = [];

  // Hub: all regions and prefectures.
  const hub = places.regions.map(r => {
    const prefs = places.prefectures.filter(p => p.region === r);
    return `<section class="guide-region" id="${r}"><h2>${esc(t('region.' + r + '.name'))}<small>${esc(t('region.' + r + '.tag'))}</small></h2><p>${esc(t('region.' + r + '.desc'))}</p>
<ul class="guide-prefs">${prefs.map(p => `<li><a href="/sake/${p.id}/">${esc(name(p.id))}<small>${byPref.get(p.id).length}銘柄</small></a></li>`).join('')}</ul></section>`;
  }).join('\n');
  pages.push({ path: '/sake/', html: layout({
    site, path: '/sake/', title: '都道府県別 日本酒ガイド｜47都道府県の酒蔵と銘柄｜酒蔵紀行',
    description: `47都道府県の日本酒の特徴と、全国${brands.length}銘柄の酒蔵・産地を地域別に紹介。酒造りの文化を学びながら、地図のスタンプを集めよう。`,
    crumbs: [['酒蔵紀行', '/'], ['都道府県別 日本酒ガイド', '/sake/']],
    body: `<h1>都道府県別 日本酒ガイド</h1><p class="guide-lead">全国${brands.length}銘柄を、47都道府県と8つの地方ごとにまとめました。県を選ぶと、地域の特徴と酒蔵・銘柄の一覧が見られます。</p>
${hub}
<p class="guide-cta"><a class="btn primary" href="/#/map">アプリで地図のスタンプを集める</a></p>`
  }) });

  // One page per prefecture.
  for (const p of places.prefectures) {
    const list = byPref.get(p.id), pn = name(p.id), path = `/sake/${p.id}/`;
    const featured = catalog.brands.filter(b => b.pref === p.id && text['brand.' + b.id + '.name']);
    const sample = list.slice(0, 3).map(b => b.n).join('・');
    const neighbors = places.prefectures.filter(x => x.region === p.region && x.id !== p.id);
    const rows = list.map(b => `<li><b>${esc(b.n)}</b>${b.kana && b.kana !== b.n ? `<small>${esc(b.kana)}</small>` : ''}<span>${esc(b.brewery)}${b.town ? '・' + esc(b.town) : ''}</span></li>`).join('');
    pages.push({ path, html: layout({
      site, path, title: `${pn}の日本酒｜酒蔵と銘柄${list.length}件・地域の特徴｜酒蔵紀行`,
      description: `${pn}の日本酒の特徴と、${sample ? sample + 'など' : ''}${list.length}銘柄の酒蔵・産地を紹介。${t('pref.' + p.id + '.desc')}`.slice(0, 160),
      crumbs: [['酒蔵紀行', '/'], ['都道府県別 日本酒ガイド', '/sake/'], [t('region.' + p.region + '.name'), '/sake/#' + p.region], [pn, path]],
      body: `<h1>${esc(pn)}の日本酒</h1>
<p class="guide-tag">${esc(t('region.' + p.region + '.name'))}・${esc(t('region.' + p.region + '.tag'))}</p>
<section class="guide-box"><h2>地域の特徴</h2><p>${esc(t('pref.' + p.id + '.desc'))}</p><p>${esc(t('region.' + p.region + '.desc'))}</p></section>
${featured.length ? `<section class="guide-box"><h2>図鑑で学べる銘柄</h2>${featured.map(b => `<article class="guide-feature"><h3>${esc(t('brand.' + b.id + '.name'))}</h3><p class="small">${esc(t('brand.' + b.id + '.brewery'))}・${esc(t('brand.' + b.id + '.type'))}</p><p>${esc(t('brand.' + b.id + '.desc'))}</p>${/^https:\/\//.test(b.url) ? `<p><a class="kb-link" href="${esc(b.url)}" rel="noopener" target="_blank">公式サイト</a></p>` : ''}</article>`).join('')}</section>` : ''}
<section class="guide-box"><h2>${esc(pn)}の酒蔵と銘柄（${list.length}件）</h2>${list.length ? `<ul class="guide-brands">${rows}</ul>` : '<p>掲載準備中です。</p>'}</section>
<p class="guide-cta"><a class="btn primary" href="/#/pref/${p.id}">アプリで${esc(pn)}を学んでスタンプを押す</a></p>
<section class="guide-box"><h2>${esc(t('region.' + p.region + '.name'))}のほかの県</h2><ul class="guide-prefs">${neighbors.map(x => `<li><a href="/sake/${x.id}/">${esc(name(x.id))}<small>${byPref.get(x.id).length}銘柄</small></a></li>`).join('')}</ul></section>`
    }) });
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    ['/', '/about/', ...pages.map(p => p.path)].map(p => `<url><loc>${esc(site + p)}</loc></url>`).join('\n') + '\n</urlset>\n';
  const robots = `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`;
  return { pages, sitemap, robots };
}
