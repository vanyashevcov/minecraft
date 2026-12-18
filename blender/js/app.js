/* Логіка сайту Blender. Дані (посилання, вимоги, відео) — у js/data.js */
(function () {
  const { D, CONTACT, ZOOM_TEST, ZOOM_VIDEO, LANG } = window.SITE;
  const $ = s => document.querySelector(s);

  const ICON = {
    win: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 4.5 10.5 3.4v8.1H3zM11.5 3.3 21 2v9.5h-9.5zM3 12.5h7.5v8.1L3 19.5zM11.5 12.5H21V22l-9.5-1.3z"/></svg>',
    mac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/></svg>',
    pc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    tux: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l6-6-6-6M12 19h8"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    ext: '<svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    cp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="3"/><path d="M16 11l6-4v10l-6-4Z"/></svg>',
    zoom: '<svg viewBox="0 0 24 24"><rect x="1.5" y="5" width="14.5" height="14" rx="4" fill="currentColor"/><path d="M17 10.5 22.5 7v10L17 13.5Z" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>'
  };
  const DEV_ICON = { windows: ICON.pc, mac: ICON.mac, linux: ICON.tux };
  const OS_ICON = { windows: ICON.win, mac: ICON.mac, linux: ICON.tux };
  const NAME = { windows: 'Windows', mac: 'Mac', linux: 'Linux' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ── Визначення пристрою ──
     { dev: 'windows'|'mac'|'linux'|'', stub: ''|'phone'|'tablet', os } */
  function detect(ua, touchPoints, platform) {
    ua = ua || ''; platform = platform || '';
    if (/iPhone|iPod/.test(ua)) return { dev: '', stub: 'phone', os: 'iPhone' };
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)) return { dev: '', stub: 'tablet', os: 'iPad' };
    if (/Android/.test(ua)) return /Mobile/.test(ua) ? { dev: '', stub: 'phone', os: 'Android-телефон' } : { dev: '', stub: 'tablet', os: 'Android-планшет' };
    if (/CrOS/.test(ua)) return { dev: '', stub: 'tablet', os: 'Chromebook' };
    if (/Windows|Win64|Win32/.test(ua) || /Windows/i.test(platform)) return { dev: 'windows', stub: '', os: 'Windows' };
    if (/Macintosh|Mac OS X/.test(ua) || /mac/i.test(platform)) return { dev: 'mac', stub: '', os: 'Mac' };
    if (/Linux|X11/.test(ua) || /Linux/i.test(platform)) return { dev: 'linux', stub: '', os: 'Linux' };
    return { dev: '', stub: '', os: '' };
  }
  window.detectDevice = detect;
  const me = detect(navigator.userAgent, navigator.maxTouchPoints || 0, navigator.userAgentData?.platform || navigator.platform);
  const mine = me.dev;

  let stubOk = false; try { stubOk = sessionStorage.getItem('bl-ok') === '1'; } catch (e) {}
  const store = (() => { try { return localStorage; } catch (e) { return null; } })();
  const getDone = k => { try { return JSON.parse(store?.getItem('bl-' + k) || '[]'); } catch (e) { return []; } };

  $('#devs').innerHTML = Object.entries(D).map(([k, d]) => `
    <a href="#${k}" class="${k === mine ? 'me' : ''}">
      ${k === mine ? '<span class="badge">Ваш комп’ютер</span>' : ''}
      <span class="ic">${DEV_ICON[k]}</span>
      <strong>${esc(d.name)}</strong><small>${esc(d.sub)}</small>
      <span class="go">Інструкція<i>→</i></span>
    </a>`).join('');
  if (mine) {
    $('#dev-sub').textContent = `Ми визначили, що у вас ${me.os}. Якщо дитина займатиметься на іншому комп’ютері, оберіть його.`;
    const m = $('#mine'); m.hidden = false; m.href = '#' + mine;
    m.innerHTML = `<span class="mi">${OS_ICON[mine]}</span><span>Ваш комп’ютер: <b>${esc(me.os)}</b><em>Відкрити інструкцію →</em></span>`;
  }

  /* відео Zoom у вікні */
  function ytId(u) { const m = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(u); return m ? m[1] : ''; }
  function video() {
    const v = ZOOM_VIDEO || {}, src = (v.src || '').trim(), t = esc(v.title || 'Відеоінструкція'), dur = v.duration ? ' · ' + esc(v.duration) : '';
    if (!src) return `<div class="vid soon"><span class="play">${ICON.play}</span><span class="vt"><small>Відеоінструкція${dur}</small><b>${t}</b><em>Скоро з’явиться</em></span></div>`;
    return `<button class="vid" data-video><span class="play">${ICON.play}</span><span class="vt"><small>Відеоінструкція${dur}</small><b>${t}</b><em>Дивитися відео ▶</em></span></button>`;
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
    const vid = $('#vm-player video'); if (vid) vid.play().catch(() => {});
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

  let cur = '', N = 5;
  function render(k) {
    const d = D[k];
    $('#g-tag').innerHTML = OS_ICON[k] + esc(d.sub);
    $('#g-title').innerHTML = `Встановлення<br>на <u>${NAME[k]}</u>`;
    const steps = [
      ['Завантажте Blender', 'Офіційна безкоштовна програма з сайту blender.org. Завантажте останню стабільну версію — сайт сам запропонує файл для вашого комп’ютера.',
        `<div class="row">${d.dl.map(([t, u], i) => `<a class="btn ${i ? 'ghost' : ''}" href="${esc(u)}" target="_blank" rel="noopener">${ICON.dl}${esc(t)}${i ? '' : ICON.ext}</a>`).join('')}</div>`, 'cube', ''],
      ['Встановіть і запустіть', esc(d.install),
        d.cmd ? `<div class="cr cmd"><span class="lbl">Термінал</span><button class="val" data-copy="${esc(d.cmd)}" data-f="Команду">${esc(d.cmd)}</button><button class="cpi" data-copy="${esc(d.cmd)}" data-f="Команду" aria-label="Копіювати команду">${ICON.cp}</button></div>`
               : '<p class="hint">Після запуску відкриється вікно з сірим кубом посередині — це означає, що все працює.</p>', 'duck', ''],
      LANG?.show !== false ? ['Увімкніть українську мову', 'У меню Blender послідовно відкрийте:',
        `<div class="path">${(LANG.path || []).map(p => `<span>${esc(p)}</span>`).join('<i>→</i>')}</div>${LANG.note ? `<p class="hint">${ICON.globe}${esc(LANG.note)}</p>` : ''}`, 'donut', ''] : null,
      ['Підготуйте Zoom', esc(d.call[0]),
        `${video()}<div class="row"><a class="btn ghost" href="${esc(d.call[1])}" target="_blank" rel="noopener">${ICON.zoom}${esc(d.call[2])}${ICON.ext}</a>${ZOOM_TEST ? `<a class="btn ghost" href="${esc(ZOOM_TEST)}" target="_blank" rel="noopener">${ICON.cam}Тест камери й мікрофона</a>` : ''}</div>`, '', 'zoom'],
      ['Перевірте, що все працює', 'Запустіть Blender: має відкритися сцена з кубом. Покрутіть сцену, затиснувши колесо миші. Перевірте, що Zoom відкривається.',
        `<button class="btn allok" data-ok>${ICON.ok}Так, все працює!</button>`, '', '']
    ].filter(Boolean);
    N = steps.length;
    $('#bar').style.setProperty('--n', N);
    $('#bar').innerHTML = '<i></i>'.repeat(N);
    const done = getDone(k);
    $('#steps').innerHTML = steps.map(([t, p, body, art, cls], i) => `
      <div class="step ${cls} ${done.includes(i) ? 'done' : ''} ${art ? 'has-art' : ''}" data-i="${i}" ${i === N - 1 ? 'data-last' : ''}>
        <div class="num"><span>${i + 1}</span>${ICON.ok}</div>
        <div class="sb"><h3>${t}</h3><p>${p}</p>${body}
          ${i === N - 1 ? '' : `<button class="mark"><i>${ICON.ok}</i><span>${done.includes(i) ? 'Виконано' : 'Позначити як виконане'}</span></button><span class="auto">відмічено автоматично</span>`}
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
    $('#cnt').textContent = `${n} / ${N}`;
    const w = $('#win'), was = w.classList.contains('on');
    w.classList.toggle('on', n === N);
    if (n === N && !was && prog.ready) burst();
    prog.ready = true;
    try { store?.setItem('bl-' + k, JSON.stringify([...document.querySelectorAll('.step.done')].map(s => +s.dataset.i))); } catch (e) {}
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
    const cols = ['#b82998', '#ffc700', '#ffa31a', '#5fd0ff', '#8a1f72'];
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
      return;
    }
    if (e.target.closest('[data-video]')) { openVideo(); return; }
    const m = e.target.closest('.mark');
    if (m) { const st = m.closest('.step'); setStep(st, !st.classList.contains('done')); return; }
    if (e.target.closest('[data-ok]')) { setStep(e.target.closest('.step'), true); return; }
    const st = e.target.closest('.step');
    if (st && st.dataset.i === '0' && e.target.closest('a.btn')) setStep(st, true, true);
    if (st && st.classList.contains('zoom') && e.target.closest('a.btn')) setStep(st, true, true);
  });

  const cue = $('#cue'); let cueT;
  function cueCheck() {
    clearTimeout(cueT);
    if (window.scrollY > 40 || $('#v-home').hidden) { cue.classList.remove('show'); return; }
    cueT = setTimeout(() => { if (window.scrollY < 40) cue.classList.add('show'); }, 4000);
  }
  window.addEventListener('scroll', () => { if (window.scrollY > 40) cue.classList.remove('show'); }, { passive: true });

  function route() {
    const h = location.hash.slice(1);
    closeVideo();
    const stub = h === 'phone' || (me.stub && !stubOk);
    if (stub) $('#ph-title').textContent = me.stub === 'tablet' ? `На ${me.os === 'iPad' ? 'iPad' : me.os === 'Chromebook' ? 'Chromebook' : 'планшеті'} Blender не працює` : 'З телефона Blender не працює';
    $('#v-phone').hidden = !stub; $('header').hidden = stub; $('main').hidden = stub; $('footer').hidden = stub;
    if (stub) { window.scrollTo(0, 0); window.MArt?.mount($('#v-phone')); return; }
    const guide = !!D[h];
    $('#v-home').hidden = guide; $('#v-guide').hidden = !guide;
    if (guide) { cur = h; render(h); window.scrollTo(0, 0); }
    else {
      window.MArt?.mount($('#v-home'));
      if (h === 'devices') $('#devices').scrollIntoView(); else window.scrollTo(0, 0);
    }
    cueCheck();
  }
  $('#ph-copy').addEventListener('click', async () => { const u = location.href.split('#')[0]; toast(await copyText(u) ? 'Посилання скопійовано ✓' : u); });
  $('#ph-skip').addEventListener('click', () => { stubOk = true; try { sessionStorage.setItem('bl-ok', '1'); } catch (e) {} if (location.hash === '#phone') history.replaceState(null, '', location.pathname); route(); });
  window.addEventListener('hashchange', route);
  route();
})();
