/* Логіка сайту. Дані (акаунти, посилання) — у js/data.js */
(function () {
  const { ACC, BACKUP, D, CONTACT, ZOOM_TEST, ZOOM_VIDEO } = window.SITE;
  const $ = s => document.querySelector(s);

  const ICON = {
    win: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 4.5 10.5 3.4v8.1H3zM11.5 3.3 21 2v9.5h-9.5zM3 12.5h7.5v8.1L3 19.5zM11.5 12.5H21V22l-9.5-1.3z"/></svg>',
    mac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/></svg>',
    pc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    tab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    ext: '<svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    cp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="3"/><path d="M16 11l6-4v10l-6-4Z"/></svg>',
    zoom: '<svg viewBox="0 0 24 24"><rect x="1.5" y="5" width="14.5" height="14" rx="4" fill="currentColor"/><path d="M17 10.5 22.5 7v10L17 13.5Z" fill="currentColor"/></svg>'
  };
  const DEV_ICON = { windows: ICON.pc, mac: ICON.mac, android: ICON.tab, ipad: ICON.tab };
  const OS_ICON = { windows: ICON.win, mac: ICON.mac, android: ICON.tab, ipad: ICON.tab };
  const NAME = { windows: 'Windows', mac: 'Mac', android: 'Android', ipad: 'iPad' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ── Визначення пристрою ──────────────────────────────
     Повертає { dev: 'windows'|'mac'|'android'|'ipad'|'', phone: bool, os: 'назва' } */
  function detect(ua, touchPoints, platform) {
    ua = ua || ''; platform = platform || '';
    const iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1);
    if (/iPhone|iPod/.test(ua)) return { dev: '', phone: true, os: 'iPhone' };
    if (iPad) return { dev: 'ipad', phone: false, os: 'iPad' };
    if (/Android/.test(ua)) return /Mobile/.test(ua) ? { dev: '', phone: true, os: 'Android-телефон' } : { dev: 'android', phone: false, os: 'Android-планшет' };
    if (/CrOS/.test(ua)) return { dev: 'android', phone: false, os: 'Chromebook' };
    if (/Windows|Win64|Win32/.test(ua) || /Windows/i.test(platform)) return { dev: 'windows', phone: false, os: 'Windows' };
    if (/Macintosh|Mac OS X/.test(ua) || /mac/i.test(platform)) return { dev: 'mac', phone: false, os: 'Mac' };
    if (/Linux/.test(ua) || /Linux/i.test(platform)) return { dev: '', phone: false, os: 'Linux' };
    return { dev: '', phone: false, os: '' };
  }
  window.detectDevice = detect; // для перевірки
  const me = detect(navigator.userAgent, navigator.maxTouchPoints || 0, navigator.userAgentData?.platform || navigator.platform);
  const mine = me.dev;

  let phoneOk = false; try { phoneOk = sessionStorage.getItem('ph-ok') === '1'; } catch (e) {}
  const store = (() => { try { return localStorage; } catch (e) { return null; } })();
  const getDone = k => { try { return JSON.parse(store?.getItem('mya-' + k) || '[]'); } catch (e) { return []; } };

  // плитки пристроїв
  $('#devs').innerHTML = Object.entries(D).map(([k, d]) => `
    <a href="#${k}" class="${k === mine ? 'me' : ''}">
      ${k === mine ? '<span class="badge">Ваш пристрій</span>' : ''}
      <span class="ic">${DEV_ICON[k]}</span>
      <strong>${esc(d.name)}</strong><small>${esc(d.sub)}</small>
      <span class="go">Інструкція<i>→</i></span>
    </a>`).join('');
  if (mine) {
    $('#dev-sub').textContent = `Ми визначили, що у вас ${me.os}. Якщо дитина займатиметься на іншому пристрої, оберіть його.`;
    const m = $('#mine'); m.hidden = false; m.href = '#' + mine;
    m.innerHTML = `<span class="mi">${OS_ICON[mine]}</span><span>Ваш пристрій: <b>${esc(me.os)}</b><em>Відкрити інструкцію →</em></span>`;
  } else if (me.os === 'Linux') {
    $('#dev-sub').textContent = 'Схоже, у вас Linux — Minecraft Education на ньому не працює. Оберіть комп’ютер Windows або Mac чи планшет.';
  }

  const cred = (l, p) => `
    <div class="cr"><span class="lbl">Логін</span><button class="val" data-copy="${esc(l)}" data-f="Логін">${esc(l).replace('@', '@<wbr>')}</button><button class="cpi" data-copy="${esc(l)}" data-f="Логін" aria-label="Копіювати логін">${ICON.cp}</button></div>
    <div class="cr"><span class="lbl">Пароль</span><button class="val pw" data-copy="${esc(p)}" data-f="Пароль" data-pw="${esc(p)}">••••••••</button><button class="cpi" data-copy="${esc(p)}" data-f="Пароль" aria-label="Копіювати пароль">${ICON.cp}</button><button class="cpi eye" aria-label="Показати пароль">${ICON.eye}</button></div>`;

  // відеоінструкція Zoom
  const PLAY = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>';
  function ytId(u) { const m = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(u); return m ? m[1] : ''; }
  function video() {
    const v = ZOOM_VIDEO || {}, src = (v.src || '').trim(), t = esc(v.title || 'Відеоінструкція'), dur = v.duration ? ' · ' + esc(v.duration) : '';
    if (!src) return `<div class="vid soon"><span class="play">${PLAY}</span><span class="vt"><small>Відеоінструкція${dur}</small><b>${t}</b><em>Скоро з’явиться</em></span></div>`;
    return `<button class="vid" data-video><span class="play">${PLAY}</span><span class="vt"><small>Відеоінструкція${dur}</small><b>${t}</b><em>Дивитися відео ▶</em></span></button>`;
  }
  let lastFocus = null;
  function openVideo() {
    const v = ZOOM_VIDEO || {}, src = (v.src || '').trim(), id = ytId(src);
    $('#vm-title').textContent = v.title || 'Відеоінструкція';
    $('#vm-player').innerHTML = id
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(v.title || 'Відео')}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`
      : `<video controls playsinline preload="auto" src="${esc(src)}"></video>`;
    lastFocus = document.activeElement;
    $('#vmodal').hidden = false; document.body.classList.add('noscroll');
    const vid = $('#vm-player video');
    if (vid) vid.play().catch(() => {});
    $('#vm-close').focus();
  }
  function closeVideo() {
    if ($('#vmodal').hidden) return;
    const vid = $('#vm-player video'); if (vid) vid.pause();
    $('#vm-player').innerHTML = '';
    $('#vmodal').hidden = true; document.body.classList.remove('noscroll');
    lastFocus?.focus?.();
  }
  $('#vm-close').addEventListener('click', closeVideo);
  $('#vmodal').addEventListener('click', e => { if (e.target.id === 'vmodal') closeVideo(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeVideo(); });

  let cur = '';
  const copied = new Set();
  function render(k) {
    const d = D[k];
    $('#g-tag').innerHTML = OS_ICON[k] + esc(d.sub.replace(' і ', ' й '));
    $('#g-title').innerHTML = `Встановлення<br>на <u>${NAME[k]}</u>`;
    const steps = [
      ['Завантажте Minecraft Education', 'Офіційний безкоштовний застосунок від Microsoft. Без нього урок не відбудеться.',
        `<div class="row">${d.dl.map(([t, u], i) => `<a class="btn ${i ? 'ghost' : ''}" href="${esc(u)}" target="_blank" rel="noopener">${i ? ICON.dl : (k === 'windows' ? ICON.win : ICON.dl)}${esc(t)}${i ? '' : ICON.ext}</a>`).join('')}</div>`, 'duck', ''],
      ['Увійдіть з нашим акаунтом', 'Відкрийте Minecraft Education, натисніть «Увійти» і введіть логін та пароль. Натисніть на поле — воно скопіюється.',
        `<div class="creds">${cred(ACC.login, ACC.pass)}</div>
         ${BACKUP.length ? `<details><summary>Не вдається увійти? Резервні акаунти</summary><div class="bk">${BACKUP.map(([l, p], n) => `<div class="bka"><span class="bkn">Резервний акаунт ${n + 1}</span><div class="creds">${cred(l, p)}</div></div>`).join('')}</div></details>` : ''}`, 'chest', ''],
      ['Підготуйте Zoom', d.call[0],
        `${video()}<div class="row"><a class="btn ghost" href="${esc(d.call[1])}" target="_blank" rel="noopener">${ICON.zoom}${esc(d.call[2])}${ICON.ext}</a>${ZOOM_TEST ? `<a class="btn ghost" href="${esc(ZOOM_TEST)}" target="_blank" rel="noopener">${ICON.cam}Тест камери й мікрофона</a>` : ''}</div>`, '', 'zoom'],
      ['Перевірте, що все працює', 'Запустіть Minecraft Education і переконайтеся, що вхід виконано, а Zoom відкривається.',
        `<button class="btn allok" data-ok>${ICON.ok}Так, все працює!</button>`, '', '']
    ];
    const done = getDone(k);
    $('#steps').innerHTML = steps.map(([t, p, body, art, cls], i) => `
      <div class="step ${cls} ${done.includes(i) ? 'done' : ''} ${art ? 'has-art' : ''}" data-i="${i}">
        <div class="num"><span>${i + 1}</span>${ICON.ok}</div>
        <div class="sb"><h3>${t}</h3><p>${p}</p>${body}
          ${i === 3 ? '' : `<button class="mark"><i>${ICON.ok}</i><span>${done.includes(i) ? 'Виконано' : 'Позначити як виконане'}</span></button><span class="auto">відмічено автоматично</span>`}
        </div>
        ${art ? `<canvas class="sart" data-scene="${art}" aria-hidden="true"></canvas>` : ''}
      </div>`).join('');
    $('#warn').innerHTML = d.warn.map(x => `<li>${esc(x)}</li>`).join('');
    $('#req').innerHTML = d.req.map(x => `<li>${esc(x)}</li>`).join('');
    $('#help').innerHTML = esc(CONTACT.text) + (CONTACT.link ? `<br><a class="btn white" href="${esc(CONTACT.link)}" target="_blank" rel="noopener">${esc(CONTACT.linkText)}</a>` : '');
    prog.ready = false;
    prog(k);
    window.MArt?.mount($('#v-guide'));
  }

  function prog(k) {
    const n = document.querySelectorAll('.step.done').length;
    document.querySelectorAll('#bar i').forEach((s, i) => s.classList.toggle('on', i < n));
    $('#cnt').textContent = `${n} / 4`;
    const w = $('#win'), was = w.classList.contains('on');
    w.classList.toggle('on', n === 4);
    if (n === 4 && !was && prog.ready) burst();
    prog.ready = true;
    try { store?.setItem('mya-' + k, JSON.stringify([...document.querySelectorAll('.step.done')].map(s => +s.dataset.i))); } catch (e) {}
  }

  function setStep(st, on, auto) {
    if (!st || st.classList.contains('done') === on) return;
    st.classList.toggle('done', on); st.classList.toggle('autod', on && !!auto);
    const sp = st.querySelector('.mark span'); if (sp) sp.textContent = on ? 'Виконано' : 'Позначити як виконане';
    const b = st.querySelector('[data-ok]'); if (b) b.innerHTML = ICON.ok + (on ? 'Чудово, все готово!' : 'Так, все працює!');
    prog(cur);
  }

  function burst() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const b = document.createElement('div'); b.className = 'burst';
    const cols = ['#b82998', '#ffc700', '#55b233', '#ffe27a', '#8a1f72'];
    b.innerHTML = Array.from({ length: 44 }, (_, i) => {
      const a = Math.random() * 6.28, r = 160 + Math.random() * 260;
      return `<i style="background:${cols[i % 5]};--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r + 120}px;--r:${Math.random() * 360}deg"></i>`;
    }).join('');
    document.body.appendChild(b); setTimeout(() => b.remove(), 1400);
  }

  let tt;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 1600); }

  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (er) {}
      ta.remove(); return ok;
    }
  }

  document.addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]');
    if (c) {
      const ok = await copyText(c.dataset.copy);
      toast(ok ? `${c.dataset.f || 'Текст'} скопійовано ✓` : 'Виділіть і скопіюйте вручну');
      const row = c.closest('.cr'); row?.classList.add('flash'); setTimeout(() => row?.classList.remove('flash'), 700);
      const st = c.closest('.step');
      if (st && st.dataset.i === '1') { copied.add(c.dataset.f); if (copied.has('Логін') && copied.has('Пароль')) setStep(st, true, true); }
      return;
    }
    if (e.target.closest('[data-video]')) { openVideo(); return; }
    const eye = e.target.closest('.eye');
    if (eye) { const v = eye.parentNode.querySelector('.pw'); const sh = v.textContent.startsWith('•'); v.textContent = sh ? v.dataset.pw : '••••••••'; eye.classList.toggle('on', sh); return; }
    const m = e.target.closest('.mark');
    if (m) { const st = m.closest('.step'); setStep(st, !st.classList.contains('done')); return; }
    if (e.target.closest('[data-ok]')) { setStep(e.target.closest('.step'), true); return; }
    const st = e.target.closest('.step');
    if (st && (st.dataset.i === '0' || st.dataset.i === '2') && e.target.closest('a.btn')) setStep(st, true, true);
  });

  // підказка «Оберіть пристрій», якщо людина 4 с стоїть угорі
  const cue = $('#cue'); let cueT;
  function cueCheck() {
    clearTimeout(cueT);
    if (window.scrollY > 40 || $('#v-home').hidden) { cue.classList.remove('show'); return; }
    cueT = setTimeout(() => { if (window.scrollY < 40) cue.classList.add('show'); }, 4000);
  }
  window.addEventListener('scroll', () => { if (window.scrollY > 40) cue.classList.remove('show'); }, { passive: true });

  function route() {
    const h = location.hash.slice(1);
    const stub = h === 'phone' || (me.phone && !phoneOk);
    $('#v-phone').hidden = !stub; $('header').hidden = stub; $('main').hidden = stub; $('footer').hidden = stub;
    closeVideo();
    if (stub) { window.scrollTo(0, 0); window.MArt?.mount($('#v-phone')); return; }
    const guide = !!D[h];
    $('#v-home').hidden = guide; $('#v-guide').hidden = !guide;
    if (guide) { cur = h; copied.clear(); render(h); window.scrollTo(0, 0); }
    else {
      window.MArt?.mount($('#v-home'));
      if (h === 'devices') $('#devices').scrollIntoView(); else window.scrollTo(0, 0);
    }
    cueCheck();
  }

  $('#ph-copy').addEventListener('click', async () => { const u = location.href.split('#')[0]; toast(await copyText(u) ? 'Посилання скопійовано ✓' : u); });
  $('#ph-skip').addEventListener('click', () => { phoneOk = true; try { sessionStorage.setItem('ph-ok', '1'); } catch (e) {} if (location.hash === '#phone') history.replaceState(null, '', location.pathname); route(); });
  window.addEventListener('hashchange', route);
  route();
})();
