/* 網站的動作程式。更新內容請改 content.js，這個檔案通常不用動。 */
(() => {
  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const link = (u) => (/^https?:\/\//.test(u || '') ? esc(u) : '');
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
  const pic = (img, name, demo) => demo ? `<div class="pic demo">${demo}</div>` : `<div class="pic">${img ? `<img src="${esc(img)}" alt="${esc(name)}" loading="lazy">` : esc([...name][0] || '')}</div>`;
  const list = (id, data, sample, wrap, item, title, who) => {
    const rows = data.length ? data : SITE.demo ? sample : [];
    $(`#${id}-list`).innerHTML = rows.length
      ? wrap(rows.map((r) => item(r, !data.length)).join(''))
      : `<div class="soon">${face(who, ALT[who] ? 'alt' : '')}<h2>${title}準備中</h2><p>公布後會放在這裡，<br>也歡迎追蹤我們的社群。</p></div>`;
  };
  const fill = (n, o) => Array.from({ length: n }, () => o);

  list('rules', SITE.rules || [], fill(2, { title: '[規範分類]', items: ['[規範內容]', '[規範內容]'] }),
    (h) => `<div class="rules">${h}</div>`,
    (r) => `<section class="rule"><h2>${esc(r.title)}</h2><ol>${(r.items || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ol></section>`,
    '活動規範', 'matsuko');
  list('circles', SITE.circles, fill(6, { booth: '[攤位編號]', name: '[社團名稱]' }),
    (h) => `<ul class="grid">${h}</ul>`,
    (r, d) => {
      const name = link(r.url) ? `<a href="${link(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a>` : esc(r.name);
      return `<li>${pic(r.img, r.name, d && '[社團圖]')}<p class="no">${esc(r.booth)}</p><p class="name">${name}</p></li>`;
    }, '社團名單', 'baozitou');
  list('events', SITE.events, fill(2, { time: '[活動時間]', name: '[活動名稱]', text: '[活動說明與參加方式]' }),
    (h) => `<div class="cards">${h}</div>`,
    (r, d) => `<article class="card">${r.img || d ? pic(r.img, r.name, d && '[活動圖]') : ''}<p class="time">${esc(r.time)}</p><h2>${esc(r.name)}</h2><p class="text">${esc(r.text)}</p></article>`,
    '特別企劃', 'maoxiaqu');
  list('goods', SITE.goods, fill(4, { name: '[商品名稱]', price: '[價格]' }),
    (h) => `<ul class="grid goods">${h}</ul>`,
    (r, d) => `<li>${pic(r.img, r.name, d && '[商品圖]')}<p class="name">${esc(r.name)}</p>${r.price ? `<p class="price">NT$ ${esc(r.price)}</p>` : ''}</li>`,
    '大會商品', 'waha');
  list('faq', SITE.faq.filter((f) => f.a || SITE.demo), [],
    (h) => `<div class="faq">${h}</div>`,
    (r) => `<details><summary>${esc(r.q)}</summary><p>${esc(r.a || '[回答內容]')}</p></details>`,
    '常見問題', 'sukiya');
  $('#faq-list details')?.setAttribute('open', '');

  /* ---------- 換頁與手機選單 ---------- */
  const PAGES = ['info', 'rules', 'circles', 'events', 'goods', 'faq'];
  const menu = (open) => {
    root.classList.toggle('menu-open', open);
    $('#menu').setAttribute('aria-expanded', open);
    $('#menu').setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
  };
  const show = (move) => {
    const id = PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'info';
    PAGES.forEach((p) => { $(`#p-${p}`).hidden = p !== id; });
    document.querySelectorAll('.timetable a').forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    menu(false);
    if (move) { scrollTo(0, 0); $(`#p-${id} h1[tabindex]`)?.focus({ preventScroll: true }); }
  };
  addEventListener('hashchange', () => show(true));
  document.querySelectorAll('.timetable a').forEach((a) => a.addEventListener('click', () => { menu(false); scrollTo(0, 0); }));
  $('#menu').addEventListener('click', () => menu(!root.classList.contains('menu-open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') root.classList.contains('is-opening') ? (!$('#skip').hidden && finish()) : menu(false); });
  show(false);

  /* 首頁下方的往下提示：一滑動就隱藏 */
  addEventListener('scroll', () => root.classList.toggle('scrolled', scrollY > 30), { passive: true });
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
  [...O.lines, O.yes, O.maybe].forEach((l) => { if (l.voice && !voices[l.voice]) { const a = new Audio(l.voice); a.preload = 'auto'; voices[l.voice] = a; } });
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
    if (AC && location.protocol !== 'file:') fetch(O.bgm).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => { bytes = b; }).catch(() => {});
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
      if (!el) { el = new Audio(O.bgm); el.loop = true; el.preload = 'auto'; }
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
    closing = setTimeout(() => { root.classList.remove('is-opening'); $('#opening').classList.remove('out'); closing = 0; }, still ? 0 : 450);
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
