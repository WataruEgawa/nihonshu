/* Sharing without any account on our side: the phone's share sheet (Web Share API) when available,
   otherwise X / LINE share links, copy link and save image. Goes through the "share" hook. */
(function (root) {
  'use strict';
  const doc = root.document;
  const { t } = root.KB_I18N;
  const { esc, tx, icon } = root.KB_UI;
  const D = root.KB_DATA, R = root.KB_RULES, S = root.KB_STORE;
  const hooks = root.AI_HEART_HOOKS;

  const appUrl = () => root.Capacitor?.isNativePlatform?.() ? 'https://nihonshu-xi.vercel.app/' : root.location.origin + root.location.pathname.replace(/index\.html$/, '');
  const SERIF = 'JourneyMincho,"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif';
  const SANS = '"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",system-ui,sans-serif';

  function loadImage(src) {
    return new Promise(resolve => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src; });
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // 1080 x 1350 (4:5) picture of the stamp map, sized for SNS feeds.
  async function mapImage(state) {
    const W = 1080, H = 1350, c = doc.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#faf8f1';
    ctx.fillRect(0, 0, W, H);
    const art = await loadImage('assets/journey/dawn.webp');
    if (art) ctx.drawImage(art, 0, 0, W, W / 3);
    const stamped = R.stampedPrefs(state), n = stamped.size;
    ctx.fillStyle = '#96301f'; ctx.font = '600 21px ' + SERIF;
    ctx.fillText('SAKAGURA KIKO', 52, 113);
    ctx.fillStyle = '#172f40'; ctx.font = '700 68px ' + SERIF;
    ctx.fillText(t('app.title'), 50, 196, 300);
    ctx.font = '700 46px ' + SERIF;
    ctx.fillText(t('share.image.count', n), 54, 440);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#b23623'; ctx.font = '600 30px ' + SANS;
    ctx.fillText(t('share.image.sub', R.earnedBadges(state).length), W - 54, 440);
    ctx.textAlign = 'center';

    // Map of Japan with real prefecture shapes
    const M = D.japanMap, top = 480, bottom = H - 120;
    const k = Math.min((W - 100) / M.w, (bottom - top) / M.h);
    const ox = (W - M.w * k) / 2, oy = top;
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k);
    roundRect(ctx, M.inset.x, M.inset.y, M.inset.w, M.inset.h, 10);
    ctx.lineWidth = 1.5 / k; ctx.strokeStyle = '#b1c4c0'; ctx.stroke();
    for (const p of D.places.prefectures) {
      const shape = new Path2D(M.prefs[p.id].d), on = stamped.has(p.id);
      ctx.fillStyle = on ? '#c0473d' : '#779591'; ctx.fill(shape);
      ctx.lineWidth = 1.2 / k; ctx.strokeStyle = on ? 'rgba(255,190,170,0.8)' : '#faf8f1'; ctx.stroke(shape);
    }
    ctx.restore();
    ctx.font = '700 22px ' + SANS;
    for (const p of D.places.prefectures) {
      if (!stamped.has(p.id)) continue;
      const L = M.prefs[p.id], x = ox + L.lx * k, y = oy + L.ly * k, label = root.KB_UI.prefShort(p.id);
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(16,13,22,0.85)'; ctx.strokeText(label, x, y - 12);
      ctx.fillStyle = '#fff3e6'; ctx.fillText(label, x, y - 12);
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fillStyle = '#b23623'; ctx.fill();
    }

    ctx.fillStyle = '#172f40'; ctx.font = '500 24px ' + SANS;
    ctx.fillText(t('app.tagline'), W / 2, H - 78);
    ctx.fillStyle = '#b23623'; ctx.font = '600 24px ' + SANS;
    ctx.fillText(appUrl().replace(/^https?:\/\//, '').replace(/\/$/, ''), W / 2, H - 40);
    return new Promise(resolve => c.toBlob(resolve, 'image/png'));
  }

  function payload(kind, record) {
    const s = S.get(), tags = t('share.tags');
    if (kind === 'stamp' && record) {
      const brand = record.brand ? t('brand.' + record.brand + '.name') : record.name;
      return { kind, text: t('share.text.stamp', t('pref.' + record.pref + '.name'), brand, R.stampedPrefs(s).size) + ' ' + tags, url: appUrl() };
    }
    return { kind: 'map', text: t('share.text.map', R.stampedPrefs(s).size) + ' ' + tags, url: appUrl() };
  }

  function download(blob, name) {
    const a = doc.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    doc.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // Fallback sheet for browsers without the Web Share API (mostly desktop).
  function sheet(p, blob) {
    const close = () => {
      const m = doc.querySelector('.kb-share-sheet');
      if (!m) return;
      const image = m.querySelector('img');
      if (image) URL.revokeObjectURL(image.src);
      m.remove();
      doc.body.classList.remove('kb-modal-open');
    };
    close();
    const x = 'https://x.com/intent/post?text=' + encodeURIComponent(p.text) + '&url=' + encodeURIComponent(p.url);
    const line = 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(p.url) + '&text=' + encodeURIComponent(p.text);
    const preview = blob ? URL.createObjectURL(blob) : '';
    const el = doc.createElement('div');
    el.className = 'kb-modal kb-share-sheet';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', t('share.title'));
    el.innerHTML = '<div class="kb-modal-card kb-share-card"><h2>' + tx('share.title') + '</h2>' +
      (preview ? '<img class="kb-share-preview" src="' + preview + '" alt="' + tx('share.map') + '">' : '') +
      '<p class="kb-share-text">' + esc(p.text) + '</p>' +
      '<div class="kb-share-actions">' +
      '<a class="btn" href="' + esc(x) + '" target="_blank" rel="noopener">' + tx('share.x') + '</a>' +
      '<a class="btn" href="' + esc(line) + '" target="_blank" rel="noopener">' + tx('share.line') + '</a>' +
      '<button class="btn" data-share="copy">' + tx('share.copy') + '</button>' +
      (blob ? '<button class="btn" data-share="save">' + tx('share.save') + '</button>' : '') + '</div>' +
      (blob ? '<p class="note">' + tx('share.hint') + '</p>' : '') +
      '<button class="btn secondary kb-wide" data-share="close">' + tx('common.close') + '</button></div>';
    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-share]');
      if (e.target === el || (b && b.dataset.share === 'close')) { close(); return; }
      if (!b) return;
      if (b.dataset.share === 'copy') {
        try { await root.navigator.clipboard.writeText(p.text + '\n' + p.url); root.KB_APP.toast(t('share.copied')); } catch (_) { root.prompt(t('share.copy'), p.text + '\n' + p.url); }
      }
      if (b.dataset.share === 'save' && blob) { download(blob, 'sakagura-kiko-map.png'); root.KB_APP.toast(t('share.saved')); }
    });
    doc.body.classList.add('kb-modal-open');
    doc.body.appendChild(el);
    const first = el.querySelector('.btn');
    if (first) first.focus();
  }

  async function baseShare(p) {
    const blob = await mapImage(S.get());
    if (root.KB_PLATFORM?.native) {
      try {
        if (!blob) throw Error('Image unavailable');
        await root.KB_PLATFORM.shareFile({ filename: 'sakagura-kiko-map.png', blob, text: p.text + '\n' + p.url, title: t('share.title') });
        return 'shared';
      } catch (_) { root.KB_APP.toast(t('share.native.error')); return 'cancelled'; }
    }
    const file = blob && typeof File === 'function' ? new File([blob], 'sakagura-kiko-map.png', { type: 'image/png' }) : null;
    const nav = root.navigator;
    if (nav.share) {
      try {
        if (file && nav.canShare && nav.canShare({ files: [file] })) await nav.share({ files: [file], text: p.text + '\n' + p.url });
        else await nav.share({ text: p.text, url: p.url });
        return 'shared';
      } catch (e) {
        if (e && e.name === 'AbortError') return 'cancelled';
      }
    }
    sheet(p, blob);
    return 'sheet';
  }

  function share(kind = 'map', record = null) {
    return hooks.invoke('share', baseShare, payload(kind, record));
  }

  root.KB_SHARE = Object.freeze({ share, mapImage, payload });
})(window);
