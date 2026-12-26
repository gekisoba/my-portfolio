(() => {
  'use strict';
  const root = document.documentElement, $ = id => document.getElementById(id);
  const saved = localStorage.getItem('theme');
  if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  document.querySelector('.theme-toggle').addEventListener('click', () => {
    const t = root.dataset.theme;
    const dark = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    localStorage.setItem('theme', root.dataset.theme = dark ? 'light' : 'dark');
  });
  $('year').textContent = new Date().getFullYear();
  const el = (tag, text) => { const n = document.createElement(tag); if (text != null) n.textContent = text; return n; };

  fetch('assets/data.json').then(r => r.json()).then(d => {
    const reviews = d.apps.reduce((s, a) => s + a.ratingCount, 0);
    const avg = d.apps.reduce((s, a) => s + a.rating * a.ratingCount, 0) / (reviews || 1);
    $('n-apps').textContent = d.apps.length;
    $('facts').textContent = `App Store のレビュー ${reviews.toLocaleString('ja-JP')}件、平均 ★${avg.toFixed(2)}`;
    document.querySelectorAll('[data-app]').forEach(n => {
      const a = d.apps.find(x => x.id === +n.dataset.app);
      if (a) n.textContent = `★${a.rating.toFixed(1)}（${a.ratingCount}件）　${a.platforms.join(' / ')}`;
    });

    const apps = [...d.apps].sort((a, b) => b.released.localeCompare(a.released) || b.id - a.id);
    const tiles = apps.map(a => {
      const li = el('li'), l = el('a'), img = el('img');
      l.href = a.lp || a.url;
      if (!a.lp) { l.target = '_blank'; l.rel = 'noopener'; }
      l.title = a.desc;
      img.src = a.icon; img.alt = ''; img.width = img.height = 512; img.loading = 'lazy';
      l.append(img, el('b', a.name), el('small', a.platforms.join(' / ')));
      li.append(l); $('tiles').append(li);
      return [a, li];
    });
    ['すべて', ...new Set(apps.map(a => a.category))].forEach((c, i) => {
      const b = el('button', c); b.type = 'button'; b.setAttribute('aria-pressed', String(!i));
      b.addEventListener('click', () => {
        $('filters').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        tiles.forEach(([a, li]) => { li.hidden = i > 0 && a.category !== c; });
      });
      $('filters').append(b);
    });

    (d.web || []).forEach(g => {
      const li = el('li'), l = el('a'), img = el('img');
      l.href = g.url; img.src = g.thumb; img.alt = ''; img.width = 600; img.height = 315; img.loading = 'lazy';
      l.append(img, el('h3', g.name), el('p', g.desc)); li.append(l); $('play-grid').append(li);
    });
    [['retired', d.retired || []], ['others', d.others || []]].forEach(([id, items]) => {
      $('n-' + id).textContent = items.length + '本';
      items.forEach(w => {
        const li = el('li'), head = el('div'), p = el('p', w.desc);
        head.append(el('b', w.name));
        if (w.period || w.status) head.append(el('small', w.period || w.status));
        if (w.repo && w.public) {
          const l = el('a', 'GitHub'); l.href = w.repo; l.target = '_blank'; l.rel = 'noopener';
          p.append(' ', l);
        }
        li.append(head, p); $(id).append(li);
      });
    });
  }).catch(() => $('tiles').append(el('li', 'データを読み込めませんでした。')));
})();
