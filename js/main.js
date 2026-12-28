/* 網站的動作程式。更新內容請改 content.js，這個檔案通常不用動。 */
(() => {
  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const link = (u) => (/^https?:\/\//.test(u || '') ? esc(u) : '');
  /* 活動辦法、名單、商品等內容圖片的網址自動加上 index.html 裡的版本號（?v=…）：換圖後只要改版本號，訪客就會看到新圖 */
  const V = ((document.currentScript && document.currentScript.src) || '').match(/[?&]v=([^&#]+)/)?.[1] || '';
  const ver = (u) => (!u || !V || /^(https?:|data:)/.test(u) ? u : `${u}${u.includes('?') ? '&' : '?'}v=${V}`);
  const C = SITE.characters;
  const BAR = '<div class="bar"><i></i><i></i><i></i></div>';
  const face = (id, attr = '') => `<div class="win ${attr}" data-who="${id}">${BAR}<div class="face"><img src="${esc(C[id].img)}" alt=""></div></div>`;
  const ALT = { waha: 1, maoxiaqu: 1 };

  /* ---------- 報名／購票 ---------- */
  const isOpen = (b) => b.status === '開放中' && link(b.url);
  const cta = (b) => {
    const open = isOpen(b);
    const state = b.status === '已截止' ? '已截止' : open ? '開放中' : '尚未開放';
    const inner = `<b>${esc(b.label)}</b>${esc(b.note || state)}`;
    return open
      ? `<a class="cta open" href="${link(b.url)}" target="_blank" rel="noopener">${inner}</a>`
      : `<span class="cta ${state === '已截止' ? 'closed' : 'wait'}">${inner}</span>`;
  };
  document.querySelectorAll('[data-ctas]').forEach((el) => { el.innerHTML = cta(SITE.signup) + cta(SITE.ticket); });
  const dock = Boolean(isOpen(SITE.signup) || isOpen(SITE.ticket));
  $('#dock').hidden = !dock;
  root.classList.toggle('has-dock', dock);

  /* ---------- 社群與角色 ---------- */
  const XI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3L21 21M21 3L3 21"/></svg>';
  const PI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V3H13A5.500 5.500 0 0 1 13 14H6"/></svg>';
  const ICON = { x: XI, plurk: PI };
  $('#sns').innerHTML = SITE.sns.map((s) => `<a href="${link(s.url)}" target="_blank" rel="noopener">${ICON[s.type] || ''}${esc(s.name)}</a>`).join('')
    + (SITE.demo && SITE.sns.length < 2 ? '<span>[其他 SNS 連結]</span>' : '');
  $('#friends').innerHTML = ['baozitou', 'maoxiaqu', 'waha', 'sukiya', 'matsuko'].map((id) => face(id, ALT[id] ? 'alt' : '')).join('');
  document.querySelectorAll('.head').forEach((h) => {
    const id = h.dataset.char;
    h.insertAdjacentHTML('beforeend', `<img class="deco burst" src="images/deco/burst.svg" alt="">${face(id, ALT[id] ? 'alt' : '')}`);
  });

  /* ---------- 各頁清單 ---------- */
  const pic = (img, name, demo) => demo ? `<div class="pic demo">${demo}</div>` : `<div class="pic">${img ? `<img src="${esc(ver(img))}" alt="${esc(name)}" loading="lazy">` : esc([...name][0] || '')}</div>`;
  const list = (id, data, sample, wrap, item, title, who) => {
    const rows = data.length ? data : SITE.demo ? sample : [];
    $(`#${id}-list`).innerHTML = rows.length
      ? wrap(rows.map((r) => item(r, !data.length)).join(''))
      : `<div class="soon">${face(who, ALT[who] ? 'alt' : '')}<h2>${title}準備中</h2><p>公布後會放在這裡，<br>也歡迎追蹤我們的社群。</p></div>`;
  };
  const fill = (n, o) => Array.from({ length: n }, () => o);

  /* ---------- 活動辦法：三個分頁，內容寫在 content.js 的 rules ---------- */
  const R = SITE.rules || {};
  const inline = (t) => esc(t)
    .replace(/\[(.+?)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\[(.+?)\]\(#(rules-[a-z]+)\)/g, '<a href="#$2" data-tab="$2">$1</a>')
    .replace(/\[(.+?)\]\(#([a-z0-9-]+)\)/g, '<a href="#$2" data-sec="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const line = (t) => {
    let m;
    if ((m = t.match(/^!\[(.*?)\]\((.+?)\)$/))) return `<figure><a href="${esc(ver(m[2]))}" target="_blank" rel="noopener" title="點一下看大圖"><img src="${esc(ver(m[2]))}" alt="${esc(m[1])}" loading="lazy"></a></figure>`; /* 點圖開大圖 */
    if ((m = t.match(/^【(.+)】$/))) return `<h3>${inline(m[1])}</h3>`;
    if ((m = t.match(/^(\d{1,2}\.)\s*(.*)$/))) return `<p class="num"><span>${m[1]}</span><span>${inline(m[2])}</span></p>`;
    if ((m = t.match(/^>\s*(.*)$/))) return `<p class="callout">${inline(m[1])}</p>`;
    if ((m = t.match(/^-\s+(.*)$/))) return `<p class="indent">${inline(m[1])}</p>`;
    if (/^[(（]靜候更新[)）]$/.test(t)) return '<p class="tbd">靜候更新</p>';
    if (/^※/.test(t)) return `<p class="note">${inline(t)}</p>`;
    return `<p>${inline(t)}</p>`;
  };
  /* 每一段的固定連結：標題後面寫 {#英文短名}，網址/#短名 就會打開這一段 */
  const SECTIONS = {};
  const md = (text, k) => text.split(/^##\s+/m).slice(1).map((part, n) => {
    const [head, ...rest] = part.split('\n');
    const m = head.match(/^(.*?)\s*\{#([a-z0-9-]+)\}\s*$/);
    const title = (m ? m[1] : head).trim();
    const id = m && !document.getElementById(m[2]) && !SECTIONS[m[2]] ? m[2] : `${k}-${n + 1}`;
    SECTIONS[id] = `rules-${k}`;
    const body = rest.map((t) => t.trim()).filter(Boolean).map(line).join('');
    return { id, title, html: `<section class="rule" id="${id}"><h2>${inline(title)}</h2><div class="rule-body">${body}</div></section>` };
  });
  [['circle', '社團參加'], ['general', '一般參加'], ['cosplay', 'Cosplay參加']].forEach(([k, label]) => {
    const parts = md(R[k] || '', k);
    /* 第一個 ## 之前的文字（例如提醒）放在分頁最上方，不放進框裡 */
    const intro = (R[k] || '').split(/^##\s+/m)[0].split('\n').map((t) => t.trim()).filter(Boolean).map(line).join('');
    /* 快速連結列：點了跳到該區塊 */
    const jumps = parts.length > 1 ? `<nav class="jumps" aria-label="${label}辦法快速連結">${parts.map((p) => `<a href="#${p.id}">${esc(p.title)}</a>`).join('')}</nav>` : '';
    $(`#rules-${k}`).innerHTML = parts.length ? jumps + (intro ? `<div class="rules-intro">${intro}</div>` : '') + parts.map((p) => p.html).join('') : `<p class="soon-s">${label}辦法準備中，公布後會放在這裡。</p>`;
  });
  /* 快速連結列不顯示捲軸：電腦上可用滑鼠滾輪或拖曳左右移動 */
  document.querySelectorAll('.jumps').forEach((bar) => {
    bar.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = bar.scrollWidth - bar.clientWidth;
      if (max <= 0 || (e.deltaY < 0 && bar.scrollLeft <= 0) || (e.deltaY > 0 && bar.scrollLeft >= max - 1)) return;
      e.preventDefault(); bar.scrollLeft += e.deltaY;
    }, { passive: false });
    let x0 = 0, l0 = 0, down = false, moved = false;
    bar.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; l0 = bar.scrollLeft; });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      if (Math.abs(e.clientX - x0) > 4) { moved = true; bar.classList.add('dragging'); }
      if (moved) bar.scrollLeft = l0 - (e.clientX - x0);
    });
    addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => bar.classList.remove('dragging')); });
    bar.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });
  $('#rules-list').addEventListener('click', (e) => {
    const a = e.target.closest('.jumps a');
    if (!a) return;
    e.preventDefault(); /* 不改網址，免得換到別頁 */
    goSection(document.getElementById(a.hash.slice(1)), true);
  });
  /* 捲到某一段 */
  const goSection = (t, smooth) => {
    t.scrollIntoView({ behavior: smooth && !still ? 'smooth' : 'auto', block: 'start' });
    /* 上面的圖片還在載入時，載入完版面會變長：載入後再對準一次 */
    [...t.parentNode.querySelectorAll('img')].filter((im) => !im.complete && (t.compareDocumentPosition(im) & Node.DOCUMENT_POSITION_PRECEDING))
      .forEach((im) => { im.loading = 'eager'; im.addEventListener('load', () => t.scrollIntoView({ block: 'start' }), { once: true }); });
    t.querySelector('h2').setAttribute('tabindex', '-1'); t.querySelector('h2').focus({ preventScroll: true });
  };
  $('#rules-credit').textContent = R.credit || '';

  /* 活動辦法裡的圖片：點開用燈箱看，可以放大縮小、拖曳捲動 */
  const lb = document.createElement('div');
  lb.className = 'lightbox'; lb.hidden = true;
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', '圖片檢視');
  lb.innerHTML = '<div class="lb-bar"><button type="button" class="lb-out" aria-label="縮小">−</button><span class="lb-pct" aria-live="polite">100%</span><button type="button" class="lb-in" aria-label="放大">＋</button><button type="button" class="lb-close" aria-label="關閉">✕</button></div><div class="lb-stage"><img alt=""></div>';
  document.body.append(lb);
  const lbImg = lb.querySelector('img'), lbStage = lb.querySelector('.lb-stage');
  const ZOOMS = [1, 1.5, 2, 3, 4];
  let zi = 0, lbFrom = null;
  const lbSize = (cx, cy) => {
    const w = lbImg.naturalWidth, h = lbImg.naturalHeight;
    if (!w) return;
    const sw = lbStage.clientWidth - 32, sh = lbStage.clientHeight - 16;
    const fit = Math.min(sw / w, sh / h, 1);
    const old = lbImg.offsetWidth || 1;
    const fx = (lbStage.scrollLeft + (cx ?? lbStage.clientWidth / 2)) / old;
    const fy = (lbStage.scrollTop + (cy ?? lbStage.clientHeight / 2)) / (lbImg.offsetHeight || 1);
    lbImg.style.width = `${Math.round(w * fit * ZOOMS[zi])}px`;
    lb.querySelector('.lb-pct').textContent = `${Math.round(ZOOMS[zi] * 100)}%`;
    lb.classList.toggle('zoomed', zi > 0);
    lbStage.scrollLeft = fx * lbImg.offsetWidth - (cx ?? lbStage.clientWidth / 2);
    lbStage.scrollTop = fy * lbImg.offsetHeight - (cy ?? lbStage.clientHeight / 2);
  };
  const lbZoom = (d, cx, cy) => { zi = Math.max(0, Math.min(ZOOMS.length - 1, zi + d)); lbSize(cx, cy); };
  const lbOpen = (a) => {
    lbFrom = a; zi = 0;
    lbImg.alt = a.querySelector('img')?.alt || '';
    lbImg.onload = () => lbSize();
    lbImg.src = a.getAttribute('href');
    lb.hidden = false; root.classList.add('lb-open');
    if (lbImg.complete) lbSize();
    lb.querySelector('.lb-close').focus();
  };
  const lbClose = () => { lb.hidden = true; root.classList.remove('lb-open'); lbFrom?.focus(); };
  $('#rules-list').addEventListener('click', (e) => {
    const a = e.target.closest('figure a');
    if (a) { e.preventDefault(); lbOpen(a); }
  });
  lb.querySelector('.lb-in').addEventListener('click', () => lbZoom(1));
  lb.querySelector('.lb-out').addEventListener('click', () => lbZoom(-1));
  lb.querySelector('.lb-close').addEventListener('click', lbClose);
  lbImg.addEventListener('click', (e) => {
    const r = lbStage.getBoundingClientRect();
    zi = zi ? 0 : 2; lbSize(e.clientX - r.left, e.clientY - r.top);
  });
  lbStage.addEventListener('click', (e) => { if (e.target === lbStage) lbClose(); });
  lbStage.addEventListener('wheel', (e) => {
    if (!e.ctrlKey) return; /* 觸控板捏合或 Ctrl+滾輪 縮放 */
    e.preventDefault();
    const r = lbStage.getBoundingClientRect();
    lbZoom(e.deltaY < 0 ? 1 : -1, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  addEventListener('resize', () => { if (!lb.hidden) lbSize(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); lbClose(); }
    else if (e.key === '+' || e.key === '=') lbZoom(1);
    else if (e.key === '-') lbZoom(-1);
    else if (e.key === 'Tab') { /* 焦點留在燈箱裡 */
      const f = [...lb.querySelectorAll('button')]; const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  const tabs = [...document.querySelectorAll('#rules-list [role=tab]')];
  const pick = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
    });
    if (focus) tab.focus();
  };
  /* 連到活動辦法分頁的連結（活動辦法內或常見問題裡）：換到活動辦法頁、切換分頁並捲到分頁按鈕 */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-tab]');
    if (!a) return;
    const tab = tabs.find((t) => t.getAttribute('aria-controls') === a.dataset.tab);
    if (!tab) return;
    e.preventDefault();
    const go = () => { pick(tab, true); $('#rules-list .tabs').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); };
    if ($('#p-rules').hidden) { location.hash = '#rules'; setTimeout(go, 60); } else go();
  });
  /* 連到活動辦法某一段的連結（[文字](#shipping)）：切到那個分頁並捲過去 */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-sec]');
    if (!a || !SECTIONS[a.dataset.sec]) return;
    e.preventDefault();
    const go = () => { pick(tabs.find((t) => t.getAttribute('aria-controls') === SECTIONS[a.dataset.sec])); goSection(document.getElementById(a.dataset.sec), true); };
    if ($('#p-rules').hidden) { location.hash = '#rules'; setTimeout(go, 60); } else go();
  });
  tabs.forEach((t, n) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); pick(tabs[(n + d + tabs.length) % tabs.length], true); }
    });
  });
  list('circles', SITE.circles, fill(6, { booth: '[攤位編號]', name: '[社團名稱]' }),
    (h) => `<ul class="grid">${h}</ul>`,
    (r, d) => {
      const name = link(r.url) ? `<a href="${link(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a>` : esc(r.name);
      return `<li>${pic(r.img, r.name, d && '[社團圖]')}<p class="no">${esc(r.booth)}</p><p class="name">${name}</p></li>`;
    }, '社團名單', 'baozitou');
  /* ---------- 特別企劃：內容寫在 content.js 的 events ---------- */
  const EV_ICON = {
    sheet: '<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M14 10h4M14 14h4M6 16h6"/>',
    box: '<path d="M4 9h16v11H4z"/><path d="M3 9l2-4h14l2 4M9 13h6"/>',
    gift: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13"/><path d="M12 7c-2-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3-2-5 1"/>',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  };
  const br = (t) => inline(t).replace(/\n/g, '<br>');
  const evSample = [{ title: '[活動名稱]', highlight: '', lead: '[活動說明]', steps: [{ icon: 'sheet', title: '[步驟]', text: '[步驟說明]' }], infos: [{ label: '活動時間', value: '[時間]' }] }];
  const evRows = SITE.events.length ? SITE.events : SITE.demo ? evSample : [];
  $('#events-list').innerHTML = evRows.length ? evRows.map((e, i) => {
    const art = e.img ? `<div class="ev-art"><img src="${esc(ver(e.img))}" alt="${esc(e.title + (e.highlight || ''))}" loading="lazy"></div>` : SITE.demo ? '<div class="ev-art demo">[活動圖片]</div>' : '';
    const steps = (e.steps || []).length ? `<h3 class="ev-sub">參加方式</h3><ol class="ev-steps">${e.steps.map((s, n) => `<li><span class="no">${n + 1}</span>${EV_ICON[s.icon] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${EV_ICON[s.icon]}</svg>` : ''}<h4>${esc(s.title)}</h4><p>${br(s.text)}</p></li>`).join('')}</ol>` : '';
    const zones = (e.zones || []).length ? `<div class="ev-zones">${e.zones.map((z) => `<div class="ev-zone"><h3>${esc(z.title)}</h3><p>${br(z.text)}</p></div>`).join('')}</div>` : '';
    const infos = (e.infos || []).length ? `<dl class="ev-infos">${e.infos.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}${f.sub ? `<small>${esc(f.sub)}</small>` : ''}</dd></div>`).join('')}</dl>` : '';
    const note = e.note ? `<p class="ev-note">${br(e.note)}</p>` : '';
    return `<section class="ev"><span class="ev-tag">特別企劃 ${String(i + 1).padStart(2, '0')}</span><h2${e.oneLine ? ' class="one"' : ''}>${esc(e.title)}${e.highlight ? `${e.oneLine ? '' : '<br>'}<em>${esc(e.highlight)}</em>` : ''}</h2>${e.lead ? `<p class="ev-lead">${br(e.lead)}</p>` : ''}${art}${steps}${zones}${infos}${note}</section>`;
  }).join('<hr class="ev-hr">') : `<div class="soon">${face('maoxiaqu', ALT.maoxiaqu ? 'alt' : '')}<h2>特別企劃準備中</h2><p>公布後會放在這裡，<br>也歡迎追蹤我們的社群。</p></div>`;
  list('goods', SITE.goods, fill(4, { name: '[商品名稱]', price: '[價格]' }),
    (h) => `<ul class="grid goods">${h}</ul>`,
    (r, d) => `<li>${pic(r.img, r.name, d && '[商品圖]')}<p class="name">${esc(r.name)}</p>${r.price ? `<p class="price">NT$ ${esc(r.price)}</p>` : ''}</li>`,
    '大會商品', 'waha');
  list('faq', SITE.faq.filter((f) => f.a || SITE.demo), [],
    (h) => `<div class="faq">${h}</div>`,
    (r) => `<details><summary>${esc(r.q)}</summary><p>${(r.a || '[回答內容]').split(/\n\s*\n/).map((x) => `<span class="para">${inline(x)}</span>`).join('')}</p></details>`,
    '常見問題', 'sukiya');
  $('#faq-list details')?.setAttribute('open', '');

  /* ---------- 換頁與手機選單 ---------- */
  const PAGES = ['info', 'rules', 'circles', 'events', 'goods', 'faq'];
  const menu = (open) => {
    root.classList.toggle('menu-open', open);
    $('#menu').setAttribute('aria-expanded', open);
    $('#menu').setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
  };
  /* 網址是某一段（#shipping）或某個分頁（#rules-cosplay）：打開活動辦法、切到那個分頁並捲過去 */
  const goHash = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    const tabId = SECTIONS[h] || (tabs.some((t) => t.getAttribute('aria-controls') === h) ? h : '');
    if (!tabId) return false;
    pick(tabs.find((t) => t.getAttribute('aria-controls') === tabId));
    const t = document.getElementById(h);
    requestAnimationFrame(() => (SECTIONS[h] ? goSection(t) : $('#rules-list .tabs').scrollIntoView({ block: 'start' })));
    return true;
  };
  const show = (move) => {
    const h = location.hash.slice(1);
    const deep = SECTIONS[decodeURIComponent(h)] || /^rules-(circle|general|cosplay)$/.test(h);
    const id = deep ? 'rules' : PAGES.includes(h) ? h : 'info';
    PAGES.forEach((p) => { $(`#p-${p}`).hidden = p !== id; });
    document.querySelectorAll('.timetable a').forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    menu(false);
    if (deep) goHash();
    else if (move) { scrollTo(0, 0); $(`#p-${id} h1[tabindex]`)?.focus({ preventScroll: true }); }
  };
  addEventListener('hashchange', () => show(true));
  document.querySelectorAll('.timetable a').forEach((a) => a.addEventListener('click', () => { menu(false); scrollTo(0, 0); }));
  $('#menu').addEventListener('click', () => menu(!root.classList.contains('menu-open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') root.classList.contains('is-opening') ? (!$('#skip').hidden && finish()) : menu(false); });
  show(false);

  /* 首頁下方的往下提示：一滑動就隱藏 */
  addEventListener('scroll', () => {
    root.classList.toggle('scrolled', scrollY > 30);
    const far = scrollY > 500; /* 捲到下面才出現回到頂端按鈕 */
    if (far !== root.classList.contains('far')) { root.classList.toggle('far', far); $('#totop').tabIndex = far ? 0 : -1; }
  }, { passive: true });
  $('#totop').addEventListener('click', () => {
    scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    document.querySelector('.page:not([hidden]) h1[tabindex]')?.focus({ preventScroll: true });
  });
  $('#more').addEventListener('click', () => $('#p-info .title').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }));

  /* ---------- 開場 ---------- */
  const KEY = 'pinkliver-opening-seen';
  const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
  const O = SITE.opening;
  let i = 0, ending = null, timer = 0, typing = false, closing = 0;

  /* 彩色紙片：長方形和小方塊兩種，顏色取自主視覺 */
  const SHAPES = ['<rect width="10" height="17"/>', '<rect width="10" height="17"/>', '<rect width="11" height="11"/>'];
  const PAPER = ['#F28DBE', '#F8D491', '#3F66B0', '#FFFFFF', '#F4A261', '#FBE3EE'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  document.querySelectorAll('.confetti').forEach((box) => {
    const n = Number(box.dataset.n);
    box.innerHTML = Array.from({ length: n }, (_, k) => {
      const t = rnd(6, 11);
      const v = `--l:${((k + rnd(.1, .9)) / n * 100).toFixed(1)}%;--y:${rnd(8, 88).toFixed(0)}%;--s:${rnd(12, 20).toFixed(0)}px;--t:${t.toFixed(1)}s;--d:-${rnd(0, t).toFixed(1)}s;--w:${rnd(1.4, 2.6).toFixed(1)}s;--f:${rnd(2, 4.5).toFixed(1)}s;--r:${rnd(0, 360).toFixed(0)}deg`;
      return `<i style="${v}"><b><svg viewBox="0 0 20 20" fill="${PAPER[k % PAPER.length]}">${SHAPES[(k * 3 + (k >> 2)) % SHAPES.length]}</svg></b></i>`;
    }).join('');
  });
  const CAST = Object.keys(C);
  $('#cast').innerHTML = CAST.map((id) => `<div class="actor off" data-c="${id}"><div class="pose"><img class="f1" src="${esc(C[id].stand[0])}" alt=""><img class="f2" src="${esc(C[id].stand[1])}" alt=""></div></div>`).join('');
  const actor = (id) => document.querySelector(`.actor[data-c="${id}"]`);
  const reset = () => { $('.stage').classList.remove('gather'); CAST.forEach((id) => { actor(id).className = 'actor off'; }); };
  /* 表情：'1>2' 是說話時用表情 1、說完換成表情 2；也可以只填 '1' 或 '2' */
  const look = (l, when) => { const f = String(l.face || '1').split('>'); return (when ? f[f.length - 1] : f[0]) === '2'; };
  $('#yes span').textContent = O.yes.button;
  $('#maybe span').textContent = O.maybe.button;

  /* ---------- 音效 ---------- */
  const SOUND = 'pinkliver-sound';
  let sound = true, voice = null;
  try { sound = localStorage.getItem(SOUND) !== 'off'; } catch { /* 讀不到設定就預設開啟 */ }
  const voices = {};
  [...O.lines, O.yes, O.maybe].forEach((l) => { if (l.voice && !voices[l.voice]) { const a = new Audio(ver(l.voice)); a.preload = 'auto'; voices[l.voice] = a; } });
  const hush = () => { if (voice) { voice.pause(); try { voice.currentTime = 0; } catch { /* 還沒載入 */ } voice = null; } };
  const speak = (l) => {
    hush();
    if (!sound || !l.voice) return;
    voice = voices[l.voice];
    voice.play().catch(() => { /* 瀏覽器擋住聲音時，照常顯示文字 */ });
  };
  /* 背景音樂：按 START 開始循環，離開開場時淡出；和音效共用同一個開關
     iPhone 不能用程式調整 <audio> 的音量，所以先把音樂整首下載解碼，用 Web Audio 播放與淡出；
     不支援時（或直接開本機檔案時）才退回一般的 <audio> */
  const BG = (() => {
    const none = { on() {}, off() {}, silence() {}, wants: () => false };
    if (!O.bgm) return none;
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null, gain = null, bytes = null, buf = null, src = null, el = null, want = false, timer = 0, fader = 0;
    if (AC && location.protocol !== 'file:') fetch(ver(O.bgm)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => { bytes = b; }).catch(() => {});
    const ensure = () => {
      if (ctx || !AC || !bytes) return;
      /* iPhone 靜音模式下 Web Audio 預設不出聲：設成播放模式（較新的 iOS 才支援） */
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* 舊版不支援 */ }
      try { ctx = new AC(); gain = ctx.createGain(); gain.connect(ctx.destination); } catch { ctx = null; gain = null; }
    };
    const decode = () => (buf ? Promise.resolve(buf)
      : new Promise((ok, no) => { const r = ctx.decodeAudioData(bytes.slice(0), ok, no); if (r && r.catch) r.catch(no); }).then((b) => { buf = b; return b; }));
    const ramp = (v, sec) => { const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(v, t + sec); };
    const drop = () => { if (src) { try { src.stop(); } catch { /* 已停 */ } src.disconnect(); src = null; } };
    const elStop = () => { clearInterval(fader); if (el) { el.muted = true; el.pause(); el.volume = 1; } };
    const elPlay = (fresh) => {
      if (!el) { el = new Audio(ver(O.bgm)); el.loop = true; el.preload = 'auto'; }
      clearInterval(fader); el.volume = 1; el.muted = false;
      if (fresh) { try { el.currentTime = 0; } catch { /* 還沒載入 */ } }
      el.play().then(() => { if (!want || !sound) elStop(); }).catch(() => {});
    };
    const play = (fresh) => {
      clearTimeout(timer);
      if (!sound || document.hidden) return;
      ensure();
      if (!ctx) return elPlay(fresh);
      ctx.resume().catch(() => {});
      if (src && !fresh) { ramp(1, .05); return; }
      decode().then(() => {
        if (!want || !sound) return;
        drop(); src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain);
        gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setValueAtTime(1, ctx.currentTime); src.start();
      }).catch(() => { ctx = null; elPlay(fresh); });
    };
    const quiet = (sec) => {
      clearTimeout(timer);
      if (src && ctx) { ramp(0, sec); timer = setTimeout(() => { if (!want || !sound) drop(); }, sec * 1000 + 60); }
      if (el && !el.paused) {
        clearInterval(fader); const step = sec > .1 ? .1 : 1;
        fader = setInterval(() => { const v = el.volume - step; if (v > .05) { el.volume = v; if (el.volume > .99) elStop(); } else elStop(); }, 70);
        setTimeout(elStop, sec * 1000 + 100);
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (!want) return;
      if (document.hidden) { if (ctx) ctx.suspend().catch(() => {}); if (el) el.pause(); } else if (sound) { if (ctx) ctx.resume().catch(() => {}); else if (el) el.play().catch(() => {}); }
    });
    return {
      on: () => { want = true; play(true); },            /* 開場開始：從頭播放 */
      off: () => { want = false; quiet(.8); },          /* 離開開場：0.8 秒淡出 */
      silence: () => quiet(.05),                        /* 關掉聲音 */
      resume: () => { if (want) play(false); },         /* 打開聲音 */
      wants: () => want,
    };
  })();
  const paintSound = () => { $('#sound').setAttribute('aria-pressed', sound); $('#sound').setAttribute('aria-label', sound ? '音效開啟中，按一下關閉' : '音效已關閉，按一下開啟'); $('#sound i').textContent = sound ? '開' : '關'; };
  paintSound();
  $('#sound').addEventListener('click', () => {
    sound = !sound; paintSound();
    try { localStorage.setItem(SOUND, sound ? 'on' : 'off'); } catch { /* 這次有效就好 */ }
    if (!sound) { hush(); BG.silence(); } else if (!$('#talk').hidden) { BG.resume(); speak(current()); }
  });

  const current = () => ending || O.lines[i];
  const done = () => {
    clearInterval(timer); typing = false;
    actor(current().who).classList.remove('talking');
    actor(current().who).classList.toggle('smile', look(current(), true));
    $('#line').textContent = current().text;
    if (!ending && i === O.lines.length - 1) { $('#choice').hidden = false; if ($('#next').matches(':focus-visible')) $('#yes').focus({ preventScroll: true }); }
  };
  const say = () => {
    const l = current(), chars = [...l.text];
    speak(l);
    let n = 0;
    $('#choice').hidden = true;
    $('#who').textContent = C[l.who].name;
    /* 最後一句（還有選 YES 之後）全員到齊；其他時候說過話的人站到旁邊 */
    const all = ending ? ending === O.yes : i === O.lines.length - 1;
    $('.stage').classList.toggle('gather', all);
    CAST.forEach((id, k) => {
      const el = actor(id), me = id === l.who;
      const onstage = all || !el.classList.contains('off');
      el.classList.toggle('right', k % 2 === 1);
      if (me && el.classList.contains('off')) void el.offsetWidth;
      el.classList.toggle('off', !me && !onstage);
      el.classList.toggle('solo', me);
      el.classList.toggle('slot', !me && onstage);
      el.classList.toggle('front', ['waha', 'sukiya', 'maoxiaqu', 'awan'].includes(id));
      el.classList.toggle('talking', me && !still);
      el.classList.toggle('smile', me ? look(l, false) : all && ending === O.yes);
    });
    clearInterval(timer);
    if (still) return done();
    typing = true; $('#line').textContent = '';
    timer = setInterval(() => { n += 1; $('#line').textContent = chars.slice(0, n).join(''); if (n >= chars.length) done(); }, 50);
  };
  const next = () => {
    if (typing) return done();
    if (ending) return finish();
    if (i < O.lines.length - 1) { i += 1; say(); }
  };
  const finish = () => {
    if (closing) return;
    clearInterval(timer); typing = false; hush(); BG.off();
    try { localStorage.setItem(KEY, '1'); } catch { /* 無痕模式等情況：下次會再播一次 */ }
    $('#site').inert = false;
    $('#opening').classList.add('out');
    closing = setTimeout(() => { root.classList.remove('is-opening'); $('#opening').classList.remove('out'); closing = 0; goHash(); }, still ? 0 : 450);
  };
  const play = () => {
    clearTimeout(closing); closing = 0;
    i = 0; ending = null; menu(false); BG.on();
    root.classList.add('is-opening');
    $('#opening').classList.remove('out');
    $('#site').inert = true;
    $('#loading').hidden = true; $('#talk').hidden = false; $('#skip').hidden = false; reset();
    say();
  };
  $('#next').addEventListener('click', next);
  addEventListener('keydown', (e) => {
    if (!root.classList.contains('is-opening') || document.activeElement !== document.body) return;
    if (e.key === 'Enter' || e.key === ' ') {
      if ($('#talk').hidden) { if (!$('#start').hidden) { e.preventDefault(); play(); } return; }
      e.preventDefault(); $('#choice').hidden ? next() : $('#yes').focus(); }
  });
  /* 瀏覽器規定要先點過畫面才能播聲音，所以載入完先請大家按 START */
  $('#start').addEventListener('click', () => { document.activeElement.blur(); play(); });
  $('#skip').addEventListener('click', finish);
  $('#yes').addEventListener('click', () => { ending = O.yes; document.activeElement.blur(); say(); });
  $('#maybe').addEventListener('click', () => { ending = O.maybe; document.activeElement.blur(); say(); });
  /* 重看開場：從 PRESS START 開始 */
  $('#replay').addEventListener('click', () => {
    document.activeElement.blur();
    clearTimeout(closing); closing = 0; menu(false); reset();
    root.classList.add('is-opening');
    $('#opening').classList.remove('out');
    $('#site').inert = true;
    $('#talk').hidden = true; $('#loading').hidden = false;
    $('.load-bar').hidden = true; $('#loadText').hidden = true; $('#start').hidden = false; $('#skip').hidden = false;
  });

  /* 載入畫面：等角色圖載好；最久等 6 秒就先進站 */
  $('#site').inert = true;
  const imgs = ['images/logo.png', ...Object.values(C).map((c) => c.img)];
  /* 開場的表情圖要先解碼好，iPhone 第一次切換表情時才不會閃一下 */
  const poses = [...document.querySelectorAll('#cast img')];
  let loaded = 0, shown = 0;
  imgs.forEach((src) => { const im = new Image(); im.onload = im.onerror = () => { loaded += 1; }; im.src = src; });
  poses.forEach((im) => { (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { loaded += 1; }); });
  const t0 = performance.now(), least = still ? 0 : seen() ? 700 : 1800;
  const load = setInterval(() => {
    const t = performance.now() - t0;
    const real = t > 6000 ? 1 : loaded / (imgs.length + poses.length);
    shown = Math.max(shown, Math.min(real, least ? t / least : 1));
    const pct = Math.round(shown * 100);
    $('#loadLogo').style.clipPath = pct >= 100 ? 'inset(-10px)' : `inset(-10px ${100 - pct}% -10px -10px)`;
    $('#loadBar').style.width = `${pct}%`;
    $('#loadPct').textContent = `${pct}%`;
    if (shown >= 1) { clearInterval(load); setTimeout(() => { if (seen()) finish(); else { $('.load-bar').hidden = true; $('#loadText').hidden = true; $('#start').hidden = false; } }, still ? 0 : 250); }
  }, 40);
})();
